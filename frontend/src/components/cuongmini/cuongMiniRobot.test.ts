/** npx tsx --test frontend/src/components/cuongmini/cuongMiniRobot.test.ts */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { it } from 'node:test';
import { DANG, KICH_BAN, TAM_VOI, TAY, TRANG_THAI, VAI_TRONG, canhTay, quaThan, daiKichBan, moiDang, vai } from './dang';
import { chonMat, chonViec, huongNhin, nghiGiua, trangEm, viecKhiBam } from './dieuKhienRobot';
import { NGU_SAU, laCamOn, laKhuya } from './giacQuan';
import { GIAT_LIEN, cuonGiat, demGiat, quyetMuc } from './mucMay';

const css = fs.readFileSync(new URL('./cuongMiniRobot.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const hinh = fs.readFileSync(new URL('./hinhRobot.tsx', import.meta.url), 'utf8');
const khop = fs.readFileSync(new URL('./RobotKhop.tsx', import.meta.url), 'utf8');
const moi = (c: Parameters<typeof chonViec>[1]) => new Set(Array.from({ length: 100 }, (_, i) => chonViec(null, c, i / 100)));
it('việc lúc rảnh: không lặp việc vừa làm, hứng tuyết chỉ có mùa đông, trang học chỉ có trò êm', () => {
  for (let i = 0; i < 100; i += 1) { assert.notEqual(chonViec('sach', { dong: true }, i / 100), 'sach'); assert.notEqual(chonViec(null, {}, i / 100), 'tuyet'); }
  assert.ok(moi({ dong: true }).has('tuyet')); assert.ok(moi({}).size >= 7); assert.deepEqual([...moi({ em: true, dong: true, nhac: true })].sort(), ['ngap', 'sach', 'viet']); assert.ok(moi({ khuya: true }).has('khuya')); assert.ok(moi({ nhac: true }).has('nhunNhay'));
});
it('nhịp: trò đầu sau 9 tới 13 giây, trang học thưa hơn, 75 giây không ai dùng thì ngủ', () => {
  assert.ok(nghiGiua(true, 0) >= 9000 && nghiGiua(true, 1) <= 15_000); assert.ok(nghiGiua(false, 0) >= 20_000 && nghiGiua(false, 1) <= 34_000); assert.ok(nghiGiua(true, 0, true) >= 20_000); assert.ok(NGU_SAU >= 60_000 && NGU_SAU <= 90_000);
  for (const d of ['/courses/linux-bash/learn', '/exam/SWT301', '/exam']) assert.ok(trangEm(d), d); for (const d of ['/', '/courses', '/roadmap/backend', '/chat']) assert.ok(!trangEm(d), d);
});
it('chọc nhiều thì dỗi rồi chóng mặt', () => assert.deepEqual([1, 2, 3, 4, 6, 7, 20].map(viecKhiBam), ['nhot', 'nhot', 'nhay', 'doi', 'doi', 'chong', 'chong']));
it('nhận ra lời cảm ơn và giờ khuya', () => {
  for (const s of ['cảm ơn bạn', 'Cám ơn nhé', 'cam on nha', 'ok thanks!', 'Thank you', 'tks']) assert.ok(laCamOn(s), s); for (const s of ['camera on hay off', 'Giải thích giúp mình', 'thankful là gì']) assert.ok(!laCamOn(s), s);
  const g = (h: number) => laKhuya(new Date(2026, 11, 24, h, 30)); assert.deepEqual([22, 23, 0, 4, 5, 12].map(g), [false, true, true, true, false, false]);
});
it('mặc định đủ hiệu ứng cho mọi máy; người dùng chọn thì theo họ, kể cả khi phiên này đã bị hạ', () => {
  assert.equal(quyetMuc(null, null), 'du'); assert.equal(quyetMuc(null, 'nhe'), 'nhe'); assert.equal(quyetMuc('du', 'nhe'), 'du'); assert.equal(quyetMuc('nhe', null), 'nhe');
  const ma = fs.readFileSync(new URL('./mucMay.ts', import.meta.url), 'utf8'); assert.doesNotMatch(ma, /hardwareConcurrency|deviceMemory|saveData/);
});
it('phao cứu: giật thật, nhiều đoạn cuộn liền nhau mới hạ; một đoạn êm là đếm lại', () => {
  const em = Array(40).fill(16.7), giat = [...Array(30).fill(16.7), ...Array(8).fill(40)]; assert.ok(!cuonGiat(em)); assert.ok(!cuonGiat([...Array(37).fill(16.7), 33, 33, 33])); assert.ok(cuonGiat(giat)); assert.ok(!cuonGiat([40, 40]));
  assert.equal([giat, giat, em, giat, giat].reduce(demGiat, 0), 2); assert.equal([giat, giat, [40], giat].reduce(demGiat, 0), GIAT_LIEN);
});
it('mắt nhìn theo chuột trong khoảng nhỏ, xa quá thì nhìn thẳng', () => { assert.deepEqual(huongNhin(2000, 0), [0, 0]); const [x, y] = huongNhin(300, -300); assert.ok(x > 0 && x <= 3 && y < 0 && y >= -2.1); });
it('tay luôn với tới: từ vai tới bàn tay không quá tầm, mọi dáng; hình chỉ vẽ trong khung', () => {
  for (const [ten, d] of moiDang()) for (const b of ['T', 'P'] as const) { const [x, y] = vai(d, b); const h = b === 'T' ? d.tT : d.tP; const xa = Math.hypot(h[0] - x, h[1] - y); assert.ok(xa <= TAM_VOI + 6 && xa >= 5, `${ten} tay ${b}: ${xa.toFixed(0)}`); assert.ok(h[0] >= -4 && h[0] <= 172 && h[1] >= 60 && h[1] <= 156, `${ten} tay ${b}`); }
});
it('khớp vai, cổ tay của CuongMini: liền đường (hở không quá 0,5 px), khớp nằm trong thân; cổ, vệt sáng, ngón nắm có đủ', () => {
  for (const [ten, d] of moiDang()) for (const b of ['T', 'P'] as const) { const k = canhTay(d, b, VAI_TRONG); const m = /^M([-\d.]+) ([-\d.]+) Q.* ([-\d.]+) ([-\d.]+)$/.exec(k.d)!.slice(1).map(Number); const h = b === 'T' ? d.tT : d.tP; assert.ok(Math.hypot(m[0] - k.vai[0], m[1] - k.vai[1]) <= 0.5 && Math.hypot(m[2] - h[0], m[3] - h[1]) <= 0.5, `${ten} ${b}`);
    /* bốn góc thân đi theo cùng phép nghiêng, nhún: khớp phải nằm giữa mép trái và mép phải */ const [tx] = quaThan(d, [50, 113]); const [px] = quaThan(d, [118, 113]); assert.ok(k.vai[0] > tx - 0.5 && k.vai[0] < px + 0.5, `${ten} vai ${b}: ${k.vai[0].toFixed(1)} ngoài ${tx.toFixed(1)}..${px.toFixed(1)}`); }
  assert.match(khop, /canhTay\(t, 'P', lien \? VAI_TRONG : 0\)/); assert.match(khop, /clipPath=\{`url\(#\$\{u\}vien\)`\}/); assert.match(khop, /cổ: nghiêng đầu không hở/); assert.match(hinh, /NAM: .*but: nam\(.*que: nam\(/);
});
it('không tay nào vắt ngang bụng: tay trái không sang quá vai phải và ngược lại, trừ dáng khoanh tay', () => {
  for (const [ten, d] of moiDang()) if (!/^(doi|nhan)/.test(ten)) { assert.ok(d.tT[0] <= 100, `${ten} tay trái`); assert.ok(d.tP[0] >= 68 || d.q < -0.5, `${ten} tay phải`); }
});
it('bước đi: khung 0 và 2 hai chân chạm đất cách nhau 28, khung 1 và 3 một chân nhấc và thân nhô 3; quay lưng bước vào thì nhấc 7', () => {
  const day = (c: readonly number[]) => c[1] + 11; const [a, b, c, e] = DANG.di;
  for (const k of [a, c]) { assert.equal(Math.abs(k.cT[0] - k.cP[0]), 28); assert.equal(day(k.cT), 156); assert.equal(day(k.cP), 156); } assert.ok(a.cP[0] > a.cT[0] && c.cT[0] > c.cP[0]);
  for (const k of [b, e]) { assert.equal(k.y, -3); assert.equal([k.cT, k.cP].filter((x) => day(x) < 156).length, 1); }
  assert.deepEqual(DANG.vao.map((k) => [156 - day(k.cT), 156 - day(k.cP), k.y]), [[7, 0, 0], [0, 0, -2], [0, 7, 0], [0, 0, -2]]); assert.ok(DANG.vao.every((k) => k.lung));
});
it('TAY khớp với dáng đang vẽ; đồ vật nào cũng có bản vẽ; tay và chân là đường liền', () => {
  for (const [t, ds] of Object.entries(DANG)) ds.forEach((x, i) => assert.deepEqual(TAY[t as keyof typeof DANG][i], { trai: x.tT, phai: x.tP }));
  for (const [ten, d] of moiDang()) for (const v of d.vat ?? []) assert.match(hinh, new RegExp(`\\b${v.ten}: `), `${ten} ${v.ten}`);
  for (const [, d] of moiDang()) for (const b of ['T', 'P'] as const) assert.match(canhTay(d, b).d, /^M-?[\d.]+ -?[\d.]+ Q-?[\d.]+ -?[\d.]+ -?[\d.]+ -?[\d.]+$/);
});
it('việc nào cũng có lấy đà, làm, rồi trở về dáng đứng; không bước nào nhanh quá mức mắt theo kịp', () => {
  for (const [t, ds] of Object.entries(KICH_BAN)) { if (['toMo', 'bitMat', 'ngu'].includes(t)) continue; assert.ok(ds.length >= 3, t); assert.ok(['nghi', 'lim'].includes(ds[ds.length - 1].d.mat), t); for (const k of ds) assert.ok(k.ms >= 90, t); assert.ok(daiKichBan(ds) <= 9000, `${t} ${daiKichBan(ds)}`); }
});
it('nhẹ máy: CSS không còn hoạt hình cho thân robot, không vòng lặp vô hạn; máy chuyển dáng dừng khi cuộn', () => {
  assert.deepEqual([...css.matchAll(/@keyframes ([\w-]+)/g)].map((m) => m[1]), ['cmr-fab-vao']); assert.ok(!/infinite/.test(css)); assert.match(khop, /dangCuon\(\)/); assert.match(khop, /clearTimeout\(h\)/); assert.ok(!/requestAnimationFrame\(/.test(khop)); assert.ok(!/setState|useState/.test(khop));
});
it('mặt lúc nghỉ: mắt nửa vầng phẳng chủ web đã chọn, không miệng; phần lớn thời gian có chớp, liếc, cúi hoặc nhắm mắt', () => {
  assert.match(hinh, /phang = .*h22 a2\.5 2\.5 0 0 1 2\.5 2\.5 v4 a13\.5 13\.5/); assert.deepEqual([TRANG_THAI.thuong.mat, TRANG_THAI.thuong.mieng], ['nghi', null]); assert.match(hinh, /return null; \/\/ lúc nghỉ không có miệng/);
  const n = Array.from({ length: 100 }, (_, i) => chonMat(i / 100)); assert.ok(n.filter((m) => m.liec === 'tho').length >= 20); assert.ok(n.every((m) => m.dai <= 3000)); for (const l of ['trai', 'phai', 'xuong']) assert.ok(n.some((m) => m.liec === l), l);
});
it('đồ đội: mỗi món trong danh sách đều có bản vẽ; không giấu sẵn đồ bằng CSS', () => {
  const mau = fs.readFileSync(new URL('./doDoi.tsx', import.meta.url), 'utf8'); const ds = [...(/CAC_DO = \[([^\]]+)\]/.exec(mau)?.[1] ?? '').matchAll(/'(\w+)'/g)].map((m) => m[1]); assert.ok(ds.length >= 12);
  for (const d of ds) assert.match(mau, new RegExp(`(?:case|===) '${d}'`), d); assert.ok(!/data-mua|display: none; \}\s*html\[data-do/.test(css));
});
