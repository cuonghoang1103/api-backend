/** npx tsx --test frontend/src/components/cuongmini/luatMuot.test.ts */
import assert from 'node:assert/strict';
import { it } from 'node:test';
import { BAT_DAU, CUON_NAC, EM_BAO_LAU, NHIP_NAC, THU_NANG, TUYET_NAC, buoc, doDoan, khungCham, moDau, veBangPhanMem, vietNho, xepHang, HAN_NHO, type TrangThai } from './luatMuot';

const D = (giat: number) => ({ giat, max: giat ? 60 : 17, so: 80 });
const chay = (t: TrangThai, ds: ReadonlyArray<readonly [number, number]>) => ds.reduce((a, [g, luc]) => buoc(a, D(g), luc), t);
it('đo: khung lẻ trên 25 ms mới là chậm; màn 30 Hz chạy đều thì không phải giật', () => {
  assert.equal(doDoan([16, 16]), null); assert.equal(doDoan(Array(60).fill(8.3))!.giat, 0); assert.equal(doDoan(Array(40).fill(33.3))!.giat, 0); const lan = [...Array(30).fill(16.7), ...Array(10).fill(50)]; assert.equal(doDoan(lan)!.giat, 0.25);
  assert.ok(doDoan(Array.from({ length: 40 }, (_, i) => (i % 2 ? 20 : 48)))!.giat >= 0.5); assert.ok(doDoan(Array(40).fill(70))!.giat === 1); assert.deepEqual([0, 0.05, 0.2, 0.5].map((g) => xepHang(D(g))), ['em', 'hoi', 'giat', 'nang']);
});
it('hạ nhanh: giật nặng thì hạ ngay, giật vừa hai đoạn liền thì hạ; một đoạn lẻ thì bỏ qua', () => {
  assert.equal(chay(BAT_DAU(), [[0.5, 1]]).nac, 1); assert.equal(chay(BAT_DAU(), [[0.15, 1]]).nac, 0); assert.equal(chay(BAT_DAU(), [[0.15, 1], [0.15, 2]]).nac, 1); assert.equal(chay(BAT_DAU(), [[0.15, 1], [0, 2], [0.15, 3]]).nac, 0);
});
it('nâng chậm: phải êm liền một phút, mỗi lần một nấc', () => {
  let t = chay(BAT_DAU(), [[0.5, 0], [0.3, 10], [0.3, 20]]); assert.equal(t.nac, 2); t = chay(t, [[0, 1000], [0, 30_000]]); assert.equal(t.nac, 2); t = chay(t, [[0, 1000 + EM_BAO_LAU]]); assert.equal(t.nac, 1); t = chay(t, [[0, 5000 + EM_BAO_LAU]]); assert.equal(t.nac, 1); t = chay(t, [[0, 1000 + 2 * EM_BAO_LAU]]); assert.equal(t.nac, 0);
});
it('không nhấp nháy: nâng lên mà giật lại thì về nấc cũ và ở đó tới hết phiên', () => {
  let t = chay(BAT_DAU(), [[0.5, 0], [0, 1000], [0, 1000 + EM_BAO_LAU]]); assert.equal(t.nac, 0); t = chay(t, [[0.5, 2000 + EM_BAO_LAU]]); assert.deepEqual([t.nac, t.san], [1, 1]);
  let doi = 0; let luc = 3000 + EM_BAO_LAU; for (let i = 0; i < 60; i += 1) { const m = buoc(t, D(0), (luc += 20_000)); if (m.nac !== t.nac) doi += 1; t = m; } assert.equal(doi, 0);
  /* giật lâu sau khi nâng thì là chuyện mới, không khoá */ let u = chay(BAT_DAU(), [[0.5, 0], [0, 1000], [0, 1000 + EM_BAO_LAU]]); u = buoc(u, D(0.5), 2000 + EM_BAO_LAU + THU_NANG); assert.deepEqual([u.nac, u.san], [1, 0]);
});
it('máy bận việc khác hoặc trang tự nặng: hạ hai lần không đỡ thì thôi, không gọt tới nấc cuối; hết bận thì trở lại đủ', () => {
  let t = BAT_DAU(); let luc = 0; for (let i = 0; i < 30; i += 1) t = buoc(t, D(0.6), (luc += 2000)); assert.equal(t.nac, 2); for (let i = 0; i < 12; i += 1) t = buoc(t, D(0), (luc += 20_000)); assert.equal(t.nac, 0);
  /* hạ có đỡ mà vẫn còn giật thì hạ tiếp */ const v = chay(BAT_DAU(), [[0.9, 1], [0.6, 2], [0.4, 3]]); assert.equal(v.nac, 3);
});
it('nấc nào cũng còn tuyết và robot; thưa dần chứ không bỏ', () => {
  for (const b of [TUYET_NAC, CUON_NAC]) { assert.equal(b.length, 4); assert.ok(b.every((x) => x > 0)); for (let i = 1; i < 4; i += 1) assert.ok(b[i] <= b[i - 1]); } for (let i = 1; i < 4; i += 1) assert.ok(NHIP_NAC[i] > NHIP_NAC[i - 1]); assert.ok(khungCham(30, 1) && khungCham(0, 8) && !khungCham(10, 3));
});
it('máy vẽ bằng phần mềm vào nấc 1 ngay và không thử lên lại lớp mờ; máy có card đồ hoạ bắt đầu đủ', () => {
  for (const x of ['ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)', 'llvmpipe (LLVM 17.0.6, 256 bits)', 'Microsoft Basic Render Driver', null]) assert.ok(veBangPhanMem(x), String(x));
  for (const x of ['ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)', 'ANGLE (NVIDIA, NVIDIA GeForce GTX 1650)', 'Mesa Intel(R) UHD Graphics 620 (KBL GT2)', 'Adreno (TM) 640', 'Mozilla', '']) assert.ok(!veBangPhanMem(x), x);
  assert.deepEqual([moDau(null, true, 0).nac, moDau(null, true, 0).san], [1, 1]); assert.deepEqual([moDau(null, false, 0).nac, moDau(null, false, 0).san], [0, 0]); let t = moDau(null, true, 0); for (let i = 0; i < 20; i += 1) t = buoc(t, D(0), i * 30_000); assert.equal(t.nac, 1);
});
it('nhớ nấc cho lần mở sau, và luôn có đường lên: êm thì nâng dần, sàn cũ quá bảy ngày thì bỏ', () => {
  const t = { ...BAT_DAU(2, 1) }; const s = vietNho(t, 1000); assert.equal(s, '2,1,1000'); assert.deepEqual([moDau(s, false, 2000).nac, moDau(s, false, 2000).san], [2, 1]); assert.equal(moDau(s, false, 1001 + HAN_NHO).san, 0); for (const x of ['x', '9,0,1', '1,1']) assert.equal(moDau(x, false, 5).nac, 0);
  let u = moDau(s, false, 2 * HAN_NHO); for (let i = 0; i < 12; i += 1) u = buoc(u, D(0), i * 20_000); assert.equal(u.nac, 0);
});
