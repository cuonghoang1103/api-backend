/** npx tsx --test frontend/src/components/chuDeMua/v2/tuyetDong.test.ts */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BoTuyet, DX, datMuc, dungGo, rToiDa, taoThanh } from './tuyetDong';

const moi = (day = 1, w = 700, tran = 16) => { const b = new BoTuyet(); b.day = 900; b.datThanh([taoThanh({ x: 100, y: 300, w, bo: 20, tran, hat: 5 }, day)]); return b; };
const chay = (b: BoTuyet, giay: number) => { for (let i = 0; i < giay * 60; i++) b.buoc(1 / 60); };
const quet = (b: BoTuyet, x0: number, x1: number, y = 292, toc = 600) => { const n = Math.max(1, Math.round((Math.abs(x1 - x0) / toc) * 60)); let v = 0; for (let i = 0; i < n; i++) { v += b.quet(x0 + ((x1 - x0) * i) / n, y, x0 + ((x1 - x0) * (i + 1)) / n, y, 1 / 60); b.buoc(1 / 60); } return v; };
const can = (b: BoTuyet, dau: number) => assert.ok(Math.abs(b.tong() + b.mat - b.roi - dau) < Math.max(0.02 * dau, 6), `lệch ${b.tong() + b.mat - b.roi - dau} trên ${dau}`);

describe('tuyết đọng', () => {
  it('dày dần rồi dừng ở trần, bo thấp dần về hai góc; tab mở lại sau rất lâu cũng không tràn', () => {
    const b = moi(0), t = b.thanh[0]; for (let i = 0; i < 30; i++) b.them(1); const giua = t.h[80]; assert.ok(giua > 3 && giua < 16);
    b.them(3600); const toi = Math.max(...t.h); assert.ok(toi > 13 && toi <= 16.01); assert.ok(t.h[1] < toi * 0.6 && t.h[t.h.length - 2] < toi * 0.6); b.them(3600); assert.equal(Math.max(...t.h), toi);
  });
  it('quét thì tuyết dồn thành cầu lăn theo hướng chuột; khối lượng giữ nguyên', () => {
    const b = moi(), dau = b.tong(); assert.ok(quet(b, 260, 420) > 500);
    assert.ok(b.cau.length >= 1); const c = b.cau.reduce((p, q) => (p.r > q.r ? p : q)); assert.ok(c.u > 300 && c.r > 8, `u ${c.u} r ${c.r}`); assert.ok(b.thanh[0].h[Math.floor(240 / DX)] < 2, 'chỗ quét qua chỉ còn lớp mỏng'); can(b, dau);
    chay(b, 4); assert.ok(b.cau.every((q) => q.v === 0)); can(b, dau); const s = moi(), d2 = s.tong(); quet(s, 700, 480); assert.ok(s.cau.some((q) => q.u < 400)); can(s, d2);
  });
  it('cầu không vượt cỡ tối đa, phần dư đùn thành ụ', () => { const b = moi(), dau = b.tong(); quet(b, 130, 640, 292, 400); for (const c of b.cau) assert.ok(c.r <= rToiDa(b.thanh[0]) * 1.03 + 0.01); can(b, dau); });
  it('hai cầu đủ lớn chạm nhau thành người tuyết, bấm trúng thì vẫy tay', () => {
    const b = moi(), dau = b.tong(); quet(b, 160, 330, 292, 300); chay(b, 2); quet(b, 740, 380, 292, 500); chay(b, 2); quet(b, 160, 420, 290, 500); chay(b, 3);
    const n = b.cau.find((c) => c.dau); assert.ok(n, `cầu: ${b.cau.map((c) => `${c.u.toFixed(0)}/${c.r.toFixed(1)}`)}`); assert.ok(n.dau < n.r); can(b, dau); n.vay = 0;
    const x = 100 + n.u, y = b.matTuyet(n) - n.r; assert.equal(b.vayTay(x + 200, y), false); assert.equal(b.vayTay(x, y), true); assert.ok(n.vay > 1);
  });
  it('đẩy khỏi mép thì rơi và vỡ vụn, hết sạch mảnh; khối lượng mất được ghi sổ', () => { const b = moi(), dau = b.tong(); quet(b, 600, 830, 292, 1200); let coManh = false; for (let i = 0; i < 300; i++) { b.buoc(1 / 60); coManh ||= b.manh.length > 0; } assert.ok(coManh); assert.equal(b.manh.length, 0); assert.ok(b.mat > 0); can(b, dau); });
  it('dốc quá thì sạt', () => { const b = moi(0), t = b.thanh[0]; b.do(t, 300, 900, 4); const cao = Math.max(...t.h); chay(b, 2); assert.ok(Math.max(...t.h) < cao * 0.5); for (let i = 1; i < t.h.length; i++) assert.ok(Math.abs(t.h[i] - t.h[i - 1]) < DX * 1.5 + 0.5); });
  it('chuột đi phía trên hoặc bên dưới mép thì không đụng tuyết', () => { const b = moi(); assert.equal(quet(b, 200, 500, 200), 0); assert.equal(quet(b, 200, 500, 330), 0); assert.equal(b.cau.length, 0); });
  it('mười phút quét liên tục: số cầu và mảnh có trần, không số nào hỏng, đứng yên thì ngủ', () => {
    const b = new BoTuyet(); b.day = 900; b.datThanh([0, 1, 2].map((i) => taoThanh({ x: 60 + i * 420, y: 260 + i * 130, w: 400, bo: 16, tran: i ? 7 : 16, hat: i * 31 }, 1)));
    let x = 100, y = 250; for (let i = 0; i < 36_000; i++) { const nx = 640 + 620 * Math.sin(i * 0.021), ny = 380 + 150 * Math.sin(i * 0.0037); b.them(1 / 60); b.quet(x, y, nx, ny, 1 / 60); b.buoc(1 / 60); x = nx; y = ny; assert.ok(b.cau.length <= 40 && b.manh.length <= 175); }
    assert.ok(Number.isFinite(b.tong())); for (const t of b.thanh) for (const v of t.h) assert.ok(v >= 0 && v < 90, String(v)); chay(b, 12); assert.equal(b.dangDong(), false);
  });
  it('thanh biến mất thì cầu trên đó cũng mất, không treo giữa màn', () => { const b = moi(); quet(b, 200, 400); b.datThanh([]); assert.equal(b.cau.filter((c) => c.th).length, 0); });
  it('gò khi để yên lâu: cao, lệch, sườn thoải, chừa đúng chỗ có chữ', () => {
    const b = moi(1), t = b.thanh[0], trong = new Float32Array(t.h.length).fill(88); for (let i = 60; i < 100; i++) trong[i] = 14; dungGo(t, 88, trong); datMuc(t, 1); b.them(9999);
    const cao = Math.max(...t.h); assert.ok(cao > 45 && cao <= 88.01, String(cao)); for (let i = 60; i < 100; i++) assert.ok(t.h[i] <= Math.max(14.5, t.goc[i] + 0.01), `cột ${i} cao ${t.h[i]}`);
    for (let i = 6; i < t.h.length - 6; i++) assert.ok(Math.abs(t.h[i] - t.h[i - 1]) < DX * 1.5, `dốc ở ${i}`); datMuc(t, 0); b.them(1); assert.ok(Math.abs(Math.max(...t.h) - cao) < 0.01, 'người dùng quay lại thì gò vẫn đó tới khi quét');
  });
  it('quét gò cao: thành bụi và cầu, không dựng thành tường', () => { const b = moi(1), t = b.thanh[0]; dungGo(t, 88, new Float32Array(t.h.length).fill(88)); datMuc(t, 1); b.them(9999); b.roi = 0; const dau = b.tong(); quet(b, 200, 700, 292, 900); let bui = 0; for (let i = 0; i < 240; i++) { bui = Math.max(bui, b.manh.length); b.buoc(1 / 60); } assert.ok(bui > 20); assert.ok(Math.max(...t.h) < 92); assert.equal(b.manh.length, 0); can(b, dau); });
  it('cầu dừng dưới chữ thì tự lăn ra chỗ trống; không có chỗ thì tan bớt', () => {
    const b = moi(), t = b.thanh[0], dau = b.tong(); t.trong = new Float32Array(t.h.length).fill(96); for (let i = 30; i < 110; i++) t.trong[i] = 14; b.quet(330, 292, 370, 292, 0.05); quet(b, 330, 400); chay(b, 12); assert.ok(b.cau.length > 0); assert.equal(b.dangDong(), false);
    for (const c of b.cau) assert.ok(c.r < 7 || t.trong[Math.floor(c.u / DX)] > 60, `u ${c.u} r ${c.r}`); can(b, dau); const h = moi(); h.thanh[0].trong = new Float32Array(h.thanh[0].h.length).fill(20); quet(h, 200, 500); chay(h, 10); for (const c of h.cau) assert.ok(c.r * 1.9 + c.dau * 2.1 <= 21); assert.equal(h.dangDong(), false);
  });
  it('nhiều quả tranh nhau một chỗ trống hẹp vẫn dừng hẳn trong ít giây', () => { const b = moi(), t = b.thanh[0]; t.trong = new Float32Array(t.h.length).fill(14); for (let i = 150; i < 160; i++) t.trong[i] = 96; for (let k = 0; k < 4; k++) { quet(b, 120, 640); quet(b, 700, 200); } chay(b, 14); assert.equal(b.dangDong(), false, b.cau.map((c) => `${c.u.toFixed(0)}/${c.r.toFixed(1)}/${c.v.toFixed(0)}/${c.toi}`).join(' ')); });
});
