/** npx tsx --test frontend/src/components/chuDeMua/v2/qua/quaNoel.test.ts */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { it } from 'node:test';
import { TAM_VOI, vai, type Dang } from '../../../cuongmini/dang';
import { BAT_DUOC, CAT_DI, CHAY_DON, CHO, DQ, KHEP, MO_NAP, THAY, dai, giuaTay } from './dangQua';
import { LOI_CHUC } from './loiChuc';
import { chonLoiChuc, conBaoLau, denLuot, docMo, duongRoi, ranh } from './luatQua';
import { SO_BUOC, daiVach, denVach } from './nhipCanh';
import { lichBan, tranHat } from './phaoHoa';

const doc = (t: string) => fs.readFileSync(new URL(t, import.meta.url), 'utf8');
const yen = { an: false, ban: false, cuon: false, go: false, hopThoai: false, video: false, coRobot: true };
it('chuyến đầu trong phiên chắc chắn có quà, sau đó thỉnh thoảng; hộp cũ chưa mở thì thôi', () => {
  assert.ok(denLuot({ daNem: 0, conHop: false, ngau: 0.99 })); assert.ok(!denLuot({ daNem: 1, conHop: false, ngau: 0.9 })); assert.ok(denLuot({ daNem: 1, conHop: false, ngau: 0.1 })); assert.ok(!denLuot({ daNem: 0, conHop: true, ngau: 0 }));
});
it('không làm phiền: đang chat, gõ, cuộn, xem video, có hộp thoại, tab ẩn, không thấy robot thì hoãn', () => {
  assert.ok(ranh(yen)); for (const k of ['an', 'ban', 'cuon', 'go', 'hopThoai', 'video'] as const) assert.ok(!ranh({ ...yen, [k]: true }), k); assert.ok(!ranh({ ...yen, coRobot: false }));
});
it('quà rời đúng tay ông Noel, tới đúng tay CuongMini, đứng thẳng, đúng cỡ; tung nhẹ lên rồi rơi, đoạn cuối gần thẳng đứng', () => {
  for (const [x0, y0, x1, y1] of [[500, 110, 700, 590], [220, 90, 345, 560], [1200, 110, 1380, 820]]) {
    const d = duongRoi(x0, y0, x1, y1), a = d.tai(0), z = d.tai(d.T); assert.ok(d.T >= 1.6 && d.T <= 2.05); assert.deepEqual([Math.round(a.x), Math.round(a.y)], [x0, y0]); assert.deepEqual([Math.round(z.x), Math.round(z.y), Math.round(Math.abs(z.xoay)), z.ti], [x1, y1, 0, 1]);
    const ys = Array.from({ length: 60 }, (_, i) => d.tai((d.T * i) / 59).y); assert.ok(Math.min(...ys) < y0 - 10 && Math.min(...ys) > y0 - 40); const p = d.tai(d.T * 0.85); assert.ok(Math.abs(x1 - p.x) < Math.abs(x1 - x0) * 0.03);
  }
});
it('CuongMini kịp ngước, vẫy, chạy về chỗ rồi đứng chờ trước khi quà tới', () => {
  assert.ok(dai(CHAY_DON) < 1600 - 40); assert.equal(CHAY_DON.at(-1)![0], 'san'); assert.equal(CHAY_DON.at(-1)![3], 0); assert.ok(dai(THAY) > 1800 && dai(THAY) < 2800); assert.ok(Math.abs(conBaoLau(-260, 40, 600, 1440, 15) - ((600 - 40 + 260) / 116) * 1000) < 1);
});
it('dáng: tay luôn với tới, bàn tay không ra khỏi hình; lúc chạy tay không vung', () => {
  for (const [ten, d0] of Object.entries(DQ)) { const d = d0 as Dang; for (const b of ['T', 'P'] as const) { const [x, y] = vai(d, b), h = b === 'T' ? d.tT : d.tP, xa = Math.hypot(h[0] - x, h[1] - y); assert.ok(xa <= TAM_VOI + 8 && xa >= 5, `${ten} tay ${b}: ${xa.toFixed(0)}`); assert.ok(h[0] >= 5 && h[0] <= 165 && h[1] >= 78 && h[1] <= 152, `${ten} tay ${b}`); } }
  const c = [DQ.chay1, DQ.chay2, DQ.chay3, DQ.san, DQ.canhP, DQ.canhT]; for (const b of ['tT', 'tP'] as const) { const xs = c.map((d) => d[b][0]), ys = c.map((d) => d[b][1]); assert.ok(Math.max(...xs) - Math.min(...xs) <= 6 && Math.max(...ys) - Math.min(...ys) <= 6, b); }
});
it('đón quà: hai tay giơ hai bên đầu, cân nhau, không dài quá cánh tay, không vắt qua ngực; hộp rơi vào giữa hai tay rồi tay khép lại', () => {
  for (const t of ['oa', 'chay1', 'chay2', 'chay3', 'canhP', 'canhT', 'san', 'chup'] as const) { const d = DQ[t] as Dang; for (const b of ['T', 'P'] as const) { const [x, y] = vai(d, b), h = b === 'T' ? d.tT : d.tP; assert.ok(Math.hypot(h[0] - x, h[1] - y) <= 38, `${t} ${b} ${Math.hypot(h[0] - x, h[1] - y).toFixed(1)}`); assert.ok(b === 'T' ? h[0] < 70 : h[0] > 98, `${t} ${b} vắt qua ngực`); } if (t !== 'chup') assert.ok(d.tT[0] < 25 && d.tP[0] > 143 && d.tT[1] < 100 && d.tP[1] < 100, t); }
  assert.equal(giuaTay('chup')[0], 84); assert.equal(KHEP[0], 'chup'); for (const t of ['sangT1', 'sangT2', 'vay1', 'vay2'] as const) { const [x, y] = vai(DQ[t], 'T'), h = DQ[t].tT; assert.ok(Math.hypot(h[0] - x, h[1] - y) <= 38, `${t} ${Math.hypot(h[0] - x, h[1] - y).toFixed(1)}`); }
});
it('hộp nằm giữa hai tay trong mọi dáng ôm: hai bàn tay cách nhau vừa bề ngang hộp, lệch cao thấp ít', () => {
  const om = new Set([...BAT_DUOC, ...CHO, ...MO_NAP, ...CAT_DI].map((b) => b[0])); for (const t of om) { const d = DQ[t] as Dang, w = d.tP[0] - d.tT[0]; assert.ok(w >= 34 && w <= 56, `${t} ${w}`); assert.ok(Math.abs(d.tP[1] - d.tT[1]) <= 8, t); }
});
it('không động tác nào giật: mỗi lần đổi dáng ít nhất 60 ms; lúc chờ phần lớn là đứng yên', () => {
  for (const ds of [THAY, CHAY_DON, BAT_DUOC, CHO, MO_NAP, CAT_DI]) for (const [t, ms] of ds) assert.ok(ms === 0 ? t.startsWith('om') : ms >= 60, t); assert.ok(CHO.reduce((a, b) => a + b[2], 0) / dai(CHO) > 0.75);
});
it('lời chúc: mười hai câu, đủ hai thứ tiếng, không hứa quà hay giảm giá, đường dẫn là trang có thật', () => {
  assert.equal(LOI_CHUC.length, 12); const app = new URL('../../../../app/', import.meta.url); for (const { chu: [vi, en], di } of LOI_CHUC) { assert.ok(vi.length > 20 && en.length > 20 && vi.length < 130 && en.length < 130); assert.doesNotMatch(`${vi} ${en} ${di?.nhan.join(' ') ?? ''}`, /\bpro\b|giảm giá|miễn phí|voucher|discount|free|—|–/i); if (di) { const khoa = /^\/courses\/(.+)$/.exec(di.href); assert.ok(khoa ? fs.existsSync(new URL(`../../../../../../content/courses/${khoa[1]}.mjs`, import.meta.url)) : fs.existsSync(new URL(`.${di.href}/page.tsx`, app)), di.href); } }
});
it('lời chúc không lặp câu vừa gặp; bộ nhớ hỏng thì coi như chưa mở lần nào', () => {
  for (let i = 0; i < 20; i += 1) assert.ok(![0, 1, 2].includes(chonLoiChuc(12, [0, 1, 2], i / 20))); assert.equal(chonLoiChuc(3, [0, 1, 2], 0.5), 0); assert.deepEqual(docMo('hỏng'), { so: 0, gap: [] }); assert.deepEqual(docMo('{"so":2,"gap":[1,"x",4]}'), { so: 2, gap: [1, 4] });
});
it('đồng hồ chung: mọi hẹn giờ rơi đúng vạch, không sớm hơn yêu cầu, vạch của cảnh trùng bước của xe', () => {
  const buoc = 15_000 / 180 / 2; for (let i = 0; i < 200; i += 1) { const nay = 1000 + i * 7.3, d = denVach(nay, 9, 123, buoc), le = ((nay + d - 123) / buoc) % 1; assert.ok(d >= 9 && d <= 9 + buoc + 0.01); assert.ok(Math.min(le, 1 - le) < 1e-6); }
  for (const giay of [10, 15]) { const xe = (giay * 1000) / SO_BUOC; for (const k of ['vay', 'mung', 'roi'] as const) { const so = xe / daiVach(xe, k); assert.ok(Math.abs(so - Math.round(so)) < 1e-9); } assert.ok(daiVach(xe, 'roi') < 30 && daiVach(xe, 'vay') <= 84); }
  assert.match(doc('../muaV2.module.css'), /animation: bay 15s steps\(180\)/);
  /* lúc diễn không dùng hoạt hình của trình duyệt: mỗi cái là một nhịp riêng, luồng chính dựng khung tới 90 lần một giây */ const qn = doc('./QuaNoel.tsx'); assert.equal(qn.match(/\.animate\(/g)?.length, 1); assert.doesNotMatch(qn, /transition:/);
});
it('nhẹ máy: điện thoại ít hạt hơn, không hoạt hình lặp vô hạn, không setInterval; ngày Noel không ghi cứng ở đây', () => {
  assert.ok(tranHat(390) <= 240 && tranHat(1440) <= 640); assert.ok(lichBan(390).length < lichBan(1440).length); assert.doesNotMatch(doc('./quaNoel.module.css'), /infinite|@keyframes/); for (const t of ['./QuaNoel.tsx', './MoQua.tsx', './phaoHoa.ts', './luatQua.ts']) assert.doesNotMatch(doc(t), /setInterval|getMonth|getDate|1224|1225/, t); assert.match(doc('../LopMuaV2.tsx'), /le === 'noel' && duong === '\/' && coNut && !nhe && !nghi && <QuaNoel/);
});
