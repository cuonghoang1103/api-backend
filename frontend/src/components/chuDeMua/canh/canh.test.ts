/** npx tsx --test frontend/src/components/chuDeMua/canh/canh.test.ts */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { CHO_MO, DUA_BAO, LOI_CHUC, VIET_CHU, X, loiHomNay, nhanNgay, soMaiNo } from './lichTet';
import { chonCo, doanTrong } from './choTrong';
import { CO_NAM_MOI, CO_TET, CO_XUAN } from './coCanh';
import { SAN_XUAN, TRONG, bongMoi, cayCua, choTuoi, docNho, ghe, kichNghi, kichTuoi, loiCay } from './lichXuan';
import { DAI_LUOT, LUOT_PHAO, chonChoPhao, demNguoc, laDemGiaoThua } from './lichNamMoi';

const O = fileURLToPath(new URL('./', import.meta.url)), cot = (n: number, v: number) => new Float32Array(n).fill(v);
describe('tìm sân', () => {
  it('đoạn trống dài nhất, bỏ qua cột có chữ', () => { const t = cot(200, 160); for (let i = 60; i < 70; i++) t[i] = 20; assert.deepEqual(doanTrong(t, 150), { dau: 280, dai: 520 }); assert.deepEqual(doanTrong(t, 200), { dau: 0, dai: 0 }); });
  it('đủ chỗ thì bày đầy đủ, hẹp thì thu nhỏ, hẹp nữa thì bỏ chậu mai, không có chỗ thì thôi', () => {
    assert.deepEqual([chonCo(cot(120, 160), CO_TET)?.bo, chonCo(cot(120, 160), CO_TET)?.ti], [0, 1]); const nho = chonCo(cot(85, 160), CO_TET)!; assert.equal(nho.bo, 0); assert.ok(nho.ti < 0.8 && nho.ti >= 0.7);
    assert.equal(chonCo(cot(62, 160), CO_TET)?.bo, 1); assert.equal(chonCo(cot(200, 60), CO_TET), null); assert.equal(chonCo(cot(40, 160), CO_TET), null);
  });
});
describe('cảnh Tết', () => {
  it('phong bao chỉ chuyền một chiều: bàn, tay ông đồ, tay CuongMini; nhận bằng cả bước đưa và bước nhận đứng yên một chỗ', () => {
    const thu = { ban: 0, ong: 1, mini: 2 }; let t = 0; for (const b of DUA_BAO) { assert.ok(thu[b.bao] >= t); t = thu[b.bao]; } const n = DUA_BAO.filter((b) => b.mini === 'nhan'); assert.deepEqual(n.map((b) => b.x), [X.nhan, X.nhan]); assert.deepEqual(n.map((b) => b.bao), ['ong', 'mini']);
    assert.equal(DUA_BAO.at(-1)!.mini, 'om'); assert.ok(CHO_MO.every((b) => b.mini === 'om' && b.bao === 'mini')); assert.ok(VIET_CHU.every((b) => b.bao === 'ban'));
  });
  it('nhân vật không ra ngoài sân, mỗi giây không quá bốn lần đổi hình, có quãng nghỉ dài đứng yên', () => { for (const ds of [DUA_BAO, CHO_MO, VIET_CHU]) { for (const b of ds) { assert.ok(b.x >= 0 && b.x + 104 <= 340); assert.ok(b.ms >= 250); } assert.ok(ds.at(-1)!.ms >= 12_000); } });
  it('mai nở thêm mỗi ngày một bông, nở hết đúng mùng một', () => { assert.deepEqual([7, 6, 3, 1, 0, -3].map(soMaiNo), [3, 4, 7, 9, 10, 10]); assert.equal(soMaiNo(200), 7); });
  it('mỗi ngày một câu, hai ngày liền không trùng, đủ hai thứ tiếng', () => { const a = new Date(2027, 1, 5), b = new Date(2027, 1, 6); assert.notDeepEqual(loiHomNay(a), loiHomNay(b)); assert.notEqual(nhanNgay(a), nhanNgay(b)); for (const l of LOI_CHUC) assert.ok(l.vi && l.en); });
});
describe('năm mới', () => {
  it('đếm ngày, rồi đếm giờ phút giây, đúng nửa đêm thì đổi sang số năm', () => {
    const so = (...a: [number, number, number, number, number, number]) => demNguoc(new Date(...a)); assert.equal(so(2026, 11, 29, 9, 0, 0).so, '3'); assert.equal(so(2026, 11, 30, 23, 59, 59).so, '2'); assert.equal(so(2026, 11, 31, 0, 0, 0).so, '24:00:00');
    assert.equal(so(2026, 11, 31, 23, 59, 50).so, '00:00:10'); assert.deepEqual([so(2027, 0, 1, 0, 0, 0).so, so(2027, 0, 1, 0, 0, 0).toi], ['2027', true]); for (const h of [0, 9, 23]) assert.ok(so(2026, 11, 31, h, 59, 59).sau <= 1100);
  });
  it('pháo hoa nổ gọn trong khung cảnh và hết trong một lượt', () => { for (const p of LUOT_PHAO) { assert.ok(p.x - p.r >= 0 && p.x + p.r <= 300 && p.y - p.r >= 0); assert.ok((p.luc + 1.8) * 1000 <= DAI_LUOT); } });
  it('pháo lớn nửa đêm: bốn tới sáu bông, không bông nào chạm chữ hay ra khỏi màn, xong trong 5,6 giây', () => {
    const hop = [{ x: 78, y: 170, w: 640, h: 330 }, { x: 760, y: 110, w: 560, h: 580 }, { x: 78, y: 560, w: 300, h: 60 }]; const ds = chonChoPhao(hop, 1440, 900, 64); assert.ok(ds.length >= 4 && ds.length <= 6, String(ds.length));
    for (const c of ds) { assert.ok(c.x - c.r >= 0 && c.x + c.r <= 1440 && c.y - c.r >= 64); assert.ok(c.luc + 0.62 + 2.2 <= 5.6, String(c.luc)); for (const b of hop) assert.ok(Math.hypot(Math.max(b.x - c.x, 0, c.x - b.x - b.w), Math.max(b.y - c.y, 0, c.y - b.y - b.h)) >= c.r); }
  });
  it('điện thoại có bản nhỏ đêm 31/12 và ngày 1/1, ngày khác thì không', () => { assert.deepEqual([[2026, 11, 30], [2026, 11, 31], [2027, 0, 1], [2027, 0, 2]].map(([y, m, d]) => laDemGiaoThua(new Date(y, m, d))), [false, true, true, false]); });
});
describe('cái cây mùa xuân', () => {
  it('mỗi bài một bông, cây chỉ lớn lên chứ không bao giờ héo', () => {
    let t = cayCua(0); assert.deepEqual(t, { muc: 1, bong: 0, chim: false, to: false }); for (let d = 1; d <= 300; d++) { const c = cayCua(d); assert.ok(c.muc >= t.muc && c.bong >= t.bong && +c.chim >= +t.chim && +c.to >= +t.to); if (d <= 60) assert.equal(c.bong, d); t = c; }
    assert.deepEqual([4, 5, 24, 25, 40].map((d) => cayCua(d).muc), [1, 2, 2, 3, 3]); assert.equal(t.bong, 60);
  });
  it('bông mới: lần đầu xem thì không, học thêm ba bài thì ba, nhiều quá thì sáu', () => assert.deepEqual([bongMoi(12, null), bongMoi(12, 9), bongMoi(12, 12), bongMoi(50, 3), bongMoi(2, 9)], [0, 3, 0, 6, 0]));
  it('khách: mỗi ngày ghé tính một lần, nghỉ lâu không bị trừ, dữ liệu hỏng thì bắt đầu lại', () => { let n = ghe(TRONG, '2027-3-1'); n = ghe(n, '2027-3-1'); assert.equal(n.ngay, 1); n = ghe(docNho(JSON.stringify(n)), '2027-4-20'); assert.equal(n.ngay, 2); assert.deepEqual(docNho('{hỏng'), TRONG); assert.deepEqual(docNho('{"ngay":"x"}'), TRONG); });
  it('hai cách bày: CuongMini không ra ngoài sân, tưới đúng gốc cây, bình ở tay suốt đường đi, về đúng chỗ cũ', () => {
    for (const bo of [0, 1]) { const san = SAN_XUAN[bo]; assert.equal(CO_XUAN[bo].rong, san.rong); const ds = kichTuoi(bo); for (const b of [...ds, ...kichNghi(bo)]) { assert.ok(b.x - 20 >= 0 && b.x + 104 <= san.rong); if (b.dang === 'di' || b.dang === 'tuoi') assert.equal(b.binh, 'tay'); } assert.equal(ds.find((b) => b.dang === 'tuoi')!.x, choTuoi(bo)); assert.equal(ds.at(-1)!.x, san.xa); assert.ok(choTuoi(bo) + 104 < san.cay + 60); }
  });
  it('lời nhắc đủ hai tiếng, số ít số nhiều tiếng Anh', () => { assert.match(loiCay(1, false).en, /1 blossom,/); assert.match(loiCay(7, true).en, /7 blossoms/); assert.match(loiCay(0, false).vi, /bông đầu tiên/); });
});
it('mọi cảnh: không vòng lặp, không hoạt ảnh trên svg, sân không nhận chuột', () => {
  const css = readFileSync(`${O}canh.module.css`, 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''); assert.match(css, /\.san \{[^}]*pointer-events: none/); assert.doesNotMatch(css, /svg[^{,]*\{[^}]*animation|infinite/); for (const f of readdirSync(O).filter((x) => /\.tsx?$/.test(x) && !x.includes('.test.'))) assert.doesNotMatch(readFileSync(O + f, 'utf8'), /requestAnimationFrame|setInterval/, f);
});
