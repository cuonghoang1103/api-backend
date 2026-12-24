#!/usr/bin/env node
/**
 * Đo hiệu ứng (robot CuongMini, tuyết, dây đèn) tốn bao nhiêu máy so với lúc tắt hết. Mở Chrome thật, có cửa sổ, DPR 2. Chỉ đọc trang.
 *
 *   node scripts/do-hieu-ung.mjs https://cuongthai.com
 *   node scripts/do-hieu-ung.mjs http://127.0.0.1:3000 --chude=xuan:tet    (mùa:lễ, xem CAC_LE ở frontend/src/lib/chuDeMua/leHoi.ts; mặc định dong)
 *   node scripts/do-hieu-ung.mjs http://127.0.0.1:3000 --trang=/,/courses,/courses/linux-bash/learn --giay=40
 *   thêm --chi=yen hoặc --chi=cuon để chỉ đo một nửa
 *   thêm --muc=day | nhe | tuDong. Mặc định tuDong: web tự hạ mức như với người dùng thật, bảng ghi mức lúc kết thúc. `day` ép đầy đủ, để thấy trần chi phí.
 *
 * Mốc của chủ web (24/12/2026):
 *   đứng yên: thêm tối đa 1,5 điểm % luồng chính; CPU chậm 6 lần: thêm tối đa 8 điểm.
 *   cuộn: khung trên 25 ms dưới 1%, CPU chậm 4 lần dưới 5%, và không kém lúc tắt hiệu ứng quá 1 điểm.
 * Thoát 1 nếu có dòng không đạt.
 */
import { createRequire } from 'node:module';
import path from 'node:path';

const [goc = 'https://cuongthai.com', ...co] = process.argv.slice(2);
const lay = (k, md) => co.find((x) => x.startsWith(`--${k}=`))?.slice(k.length + 3) ?? md;
const TRANG = lay('trang', '/,/courses,/courses/linux-bash/learn').split(','); const GIAY = Number(lay('giay', '40')); const THEM = lay('truyvan', ''); const MUC = lay('muc', 'tuDong'); const CHI = lay('chi', ''); const LAN = Number(lay('lan', '3')); const [MUA, LE = ''] = lay('chude', 'dong').split(':');
const req = createRequire(path.resolve(lay('playwright', process.cwd()), 'package.json')); const { chromium } = req('playwright');
const b = await chromium.launch({ headless: co.includes('--an'), executablePath: lay('chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome') });

async function moTrang(trang, bat, cham) {
  const c = await b.newContext({ viewport: { width: 1440, height: 860 }, deviceScaleFactor: 2 }); const p = await c.newPage();
  await p.addInitScript(([bat2, mucEp, mua, le]) => {
    if (mucEp !== 'tuDong') localStorage.setItem('chuDeMua.muc', mucEp);
    localStorage.setItem('chuDeMua', bat2 ? mua : 'macDinh'); if (le) localStorage.setItem('chuDeMua.leRieng', le); localStorage.setItem('cm.hienLai2412', '1'); localStorage.setItem('cm.daChao', '1'); localStorage.setItem('cm.nhacKhuya', String(Date.now()));
    if (!bat2) { localStorage.setItem('chuDeMua.dong', '0'); const k = 'cuong-sound-prefs-v1'; let s = {}; try { s = JSON.parse(localStorage.getItem(k) || '{}'); } catch { s = {}; } localStorage.setItem(k, JSON.stringify({ version: s.version ?? 0, ...s, state: { ...(s.state || {}), hienTroLy: false } })); }
  }, [bat, MUC, MUA, LE]);
  await p.goto(goc + trang + (THEM ? (trang.includes('?') ? '&' : '?') + THEM : ''), { waitUntil: 'load', timeout: 60_000 }); if (bat && !/\/(?:exam|learn)/.test(trang)) await p.waitForSelector('[data-lop-mua]', { state: 'attached', timeout: 60_000 }).catch(() => { throw new Error(`${trang}: lớp mùa không lên, số đo sẽ sai`); });
  await p.waitForTimeout(8000);
  const s = await c.newCDPSession(p); await s.send('Performance.enable', { timeDomain: 'threadTicks' }); /* giờ CPU của luồng, máy đang bận việc khác cũng không làm sai số */ if (cham > 1) await s.send('Emulation.setCPUThrottlingRate', { rate: cham });
  return { c, p, s };
}
const chiSo = async (s) => Object.fromEntries((await s.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
async function dungYen(trang, bat) {
  const { c, p, s } = await moTrang(trang, bat, 1); await p.waitForTimeout(1500);
  const viec = p.evaluate((ms) => new Promise((k) => { const d = new Set(); const h = setInterval(() => { const e = document.querySelector('.cmr-fab'); const v = e?.querySelector('[data-tro-nut]')?.dataset.troNut ?? e?.querySelector('.cmr')?.dataset.viec; if (v) d.add(v); }, 200); setTimeout(() => { clearInterval(h); k([...d].join(' ')); }, ms); }), GIAY * 1000);
  const a = await chiSo(s); await p.waitForTimeout(GIAY * 1000); const z = await chiSo(s); const v = await viec; await c.close();
  return { so: ((z.TaskDuration - a.TaskDuration) / GIAY) * 100, viec: v };
}
async function cuon(trang, bat, cham) {
  const { c, p } = await moTrang(trang, bat, cham); await p.mouse.move(500, 500);
  await p.evaluate(() => { window.__k = []; let t = performance.now(); const f = (n) => { window.__k.push(n - t); t = n; requestAnimationFrame(f); }; requestAnimationFrame(f); });
  const het = Date.now() + 9000; let huong = 1; let n = 0; while (Date.now() < het) { await p.mouse.wheel(0, 90 * huong); await p.waitForTimeout(16); if ((n += 1) % 90 === 0) huong = -huong; }
  const k = (await p.evaluate(() => window.__k)).slice(5); const muc = await p.evaluate(() => document.documentElement.dataset.mucMay ?? ''); await c.close(); return { muc, so: (k.filter((x) => x > 25).length / k.length) * 100, max: Math.max(...k) };
}
const dong = []; let hong = 0; const n1 = (x) => x.toFixed(2).replace('.', ',');
for (const t of TRANG) {
  // Đo giờ CPU thật của luồng một lần rồi nhân hệ số: phép làm chậm của Chrome chỉ kéo dài đồng hồ, không tăng giờ CPU, còn đo theo đồng hồ thì máy đang bận việc khác là sai.
  if (CHI !== 'cuon') { const tat = await dungYen(t, false); const mo = await dungYen(t, true); for (const [cham, moc] of [[1, 1.5], [6, 8]]) { const them = (mo.so - tat.so) * cham; const dat = them <= moc; if (!dat) hong += 1; dong.push([t, `đứng yên, CPU ${cham === 1 ? 'thường' : `chậm ${cham} lần (nhân hệ số)`}`, `${n1(tat.so * cham)}%`, `${n1(mo.so * cham)}%`, `thêm ${n1(them)} (mốc ${n1(moc)})`, dat ? 'đạt' : 'HỎNG', mo.viec]); console.log(dong.at(-1).join(' | ')); } }
  if (CHI !== 'yen') for (const [cham, moc] of [[1, 1], [4, 5]]) { const tat = { so: 0, max: 0 }; const mo = { so: 0, max: 0, muc: [] }; for (let i = 0; i < LAN; i += 1) for (const [o, bat] of [[tat, false], [mo, true]]) { const r = await cuon(t, bat, cham); o.so += r.so / LAN; o.max = Math.max(o.max, r.max); o.muc?.push(r.muc); } /* đo xen kẽ rồi lấy trung bình: một lượt dao động cỡ 1 điểm */ const dat = mo.so - tat.so <= 1 && (mo.so < moc || tat.so >= moc); if (!dat) hong += 1; dong.push([t, `cuộn, CPU ${cham === 1 ? 'thường' : `chậm ${cham} lần`}`, `${n1(tat.so)}%`, `${n1(mo.so)}%`, `khung trên 25 ms (mốc ${moc}%), dài nhất ${Math.round(mo.max)} ms`, dat ? 'đạt' : 'HỎNG', `mức cuối lượt: ${mo.muc.join(' ')}`]); console.log(dong.at(-1).join(' | ')); }
}
await b.close(); console.log(hong ? `${hong} dòng không đạt` : 'Đạt hết'); process.exit(hong ? 1 : 0);
