/** Mở trang của người học trong Chromium thật (playwright của kho) và ghi lại những gì trang HIỆN. stdin: các bước [lời, việc, …]; lời rỗng thì không in.
 * go <đường> · click <chỗ> · fill <chỗ> <chữ> · wait <ms> · until <chỗ> <chữ> · show <chỗ> · two <đường>: mở thêm trang thứ hai · tab <số> · console: các dòng lỗi trong bảng điều khiển */
import fs from 'node:fs'; import { chromium } from 'playwright';
const buoc = JSON.parse(fs.readFileSync(0, 'utf8')); const may = await chromium.launch(); const noi = await may.newContext({ locale: 'en-US' });
const loiTrang = []; noi.on('console', (m) => { if (m.type() === 'error') loiTrang.push(m.text()); });
const trang = [await noi.newPage()]; let p = trang[0]; const ra = []; const GOC = 'http://127.0.0.1:8000';
const doi = (x) => (x.startsWith('http') ? x : GOC + x);
for (const [loi, viec, ...a] of buoc) {
  if (loi) ra.push(`▸ ${loi}`);
  if (viec === 'go') await p.goto(doi(a[0]));
  else if (viec === 'two') { p = await noi.newPage(); trang.push(p); await p.goto(doi(a[0])); }
  else if (viec === 'tab') p = trang[a[0]];
  else if (viec === 'click') await p.click(a[0], { timeout: 5000 });
  else if (viec === 'fill') await p.fill(a[0], a[1]);
  else if (viec === 'wait') await p.waitForTimeout(a[0]);
  else if (viec === 'until') await p.waitForFunction(([c, t]) => document.querySelector(c)?.innerText.includes(t), [a[0], a[1]], { timeout: 30000 });
  else if (viec === 'console') ra.push(...loiTrang.splice(0));
  else if (viec === 'show') ra.push((await p.innerText(a[0])).trimEnd());
  else throw new Error(`không biết việc ${viec}`);
}
await may.close(); console.log(ra.join('\n'));
