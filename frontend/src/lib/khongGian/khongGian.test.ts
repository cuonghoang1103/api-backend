/** Không gian, phần thuần: đồng hồ theo mốc giờ, dữ liệu đã lưu, cảnh, tiếng.  npx tsx --test frontend/src/lib/khongGian/khongGian.test.ts */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { MA_CANH, mauGio, viTriTrenKhung } from './canhSong';
import { chay, chinh, chuGio, conLai, daBam, dangChay, datLai, docDongHo, doiKieu, dongHoMoi, dung, nhipTho, xetHetGio } from './dongHo';
import { BO_SAN, MA_LOP, NHOM, TIENG_CANH, bangNhau, docMuc, tiengTheo } from './lopTieng';
import { cauDangDoc, mocCau, tachCau, uocGiay } from './loiTap';
import { trangThaiYouTube } from './tinYouTube';
import { BoTron, MA_LOP as MA_LOP_AM, CAN } from '../../../public/tieng-nen/lop-v1.js';

const P = 60_000, T0 = 1_766_400_000_000;

describe('Đồng hồ', () => {
  it('25 phút là đúng 25 phút dù không ai đếm ở giữa (tab ẩn, máy ngủ)', () => {
    const d = chay(dongHoMoi(), T0);
    assert.equal(xetHetGio(d, T0 + 25 * P - 1), null);
    const k = xetHetGio(d, T0 + 25 * P)!;
    assert.deepEqual([k.viec, k.phien, k.sau.nghi, k.sau.han, conLai(k.sau, T0)], ['tap', { batDau: T0, phut: 25 }, true, null, 5 * P]);
    assert.deepEqual(xetHetGio(d, T0 + 9 * 3600_000)!.phien, { batDau: T0, phut: 25 }); // mở lại máy sau 9 giờ vẫn là một phiên 25 phút
  });
  it('tạm dừng không mất giờ, chạy tiếp giữ mã phiên; bấm chạy hai lần không đặt lại', () => {
    let d = chay(dongHoMoi(), T0);
    assert.equal(chay(d, T0 + 5 * P), d);
    d = dung(d, T0 + 10 * P);
    assert.deepEqual([dangChay(d), conLai(d, T0 + 99 * P)], [false, 15 * P]);
    d = chay(d, T0 + 60 * P);
    assert.deepEqual([d.han, d.batDau], [T0 + 75 * P, T0]);
  });
  it('thêm bớt phút: lúc chạy dời mốc, lúc tạm dừng cộng vào phần còn lại, có chặn hai đầu', () => {
    const d = chay(dongHoMoi(), T0);
    assert.equal(chinh(d, 5, T0 + P).han, T0 + 30 * P);
    assert.equal(chinh(d, -20, T0 + 24 * P).han, T0 + 25 * P); // còn ít nhất 1 phút
    assert.equal(chinh(dung(d, T0 + 10 * P), 5, T0).con, 20 * P);
    assert.deepEqual([chinh(dongHoMoi(5), -5, T0).phut, chinh(dongHoMoi(180), 5, T0).phut], [5, 180]);
  });
  it('phiên thứ tư nghỉ 15 phút; hết nghỉ không ghi phiên; đếm ngược không ghi phiên', () => {
    let d = dongHoMoi(), t = T0; const nghi: number[] = [];
    for (let i = 0; i < 4; i++) { d = chay(d, t); t = d.han!; const k = xetHetGio(d, t)!; nghi.push(k.nghiPhut); d = chay(k.sau, t); t = d.han!; const n = xetHetGio(d, t)!; assert.equal(n.phien, null); d = n.sau; }
    assert.deepEqual(nghi, [5, 5, 5, 15]);
    assert.equal(xetHetGio(chay(doiKieu(dongHoMoi(), 'dem'), T0), T0 + 15 * P)!.phien, null);
  });
  it('bấm giờ cộng dồn qua các lượt; đặt lại về 0', () => {
    let d = chay(doiKieu(dongHoMoi(), 'bam'), T0);
    d = chay(dung(d, T0 + 10_000), T0 + 60_000);
    assert.equal(daBam(d, T0 + 65_000), 15_000);
    assert.equal(daBam(datLai(d), T0), 0);
  });
  it('chữ giờ, nhịp thở 4-7-8, dữ liệu hỏng', () => {
    assert.deepEqual([chuGio(25 * P), chuGio(400), chuGio(0), chuGio(3_723_000), chuGio(1999, false)], ['25:00', '00:01', '00:00', '1:02:03', '00:01']);
    assert.deepEqual([nhipTho(0).pha, nhipTho(4).pha, nhipTho(11).pha, nhipTho(19).pha, nhipTho(4).to], [0, 1, 2, 0, 1]);
    assert.deepEqual(docDongHo({ kieu: 'x', phut: -1, han: 'mai', con: NaN }), dongHoMoi());
    assert.deepEqual(docDongHo(null), dongHoMoi());
  });
});

describe('Lời podcast chạy theo', () => {
  it('cắt câu theo dấu câu và xuống dòng, câu dài cắt ở dấu phẩy, không mất chữ', () => {
    assert.deepEqual(tachCau('Chào bạn. Hôm nay mưa!\n\n“Ở nhà nhé.” 今日は雨。いいね'), ['Chào bạn.', 'Hôm nay mưa!', '“Ở nhà nhé.”', '今日は雨。', 'いいね']);
    const dai = 'một hai ba bốn năm sáu, '.repeat(20), c = tachCau(dai);
    assert.ok(c.length > 2 && c.every((x) => x.length <= 160)); assert.equal(c.join('').replace(/\s/g, ''), dai.replace(/\s/g, ''));
    assert.ok(tachCau('a'.repeat(500)).every((x) => x.length <= 160)); assert.deepEqual(tachCau('  \n '), []);
  });
  it('mốc đã ghi thì dùng, thiếu thì chia theo độ dài; tìm đúng câu đang đọc', () => {
    const c = ['Một hai ba.', 'Bốn.']; assert.deepEqual(mocCau(c, 10, [0, 4]), [0, 4]);
    const m = mocCau(c, 10, [0]); assert.ok(m[0] === 0 && m[1]! > 5 && m[1]! < 10);
    assert.deepEqual([cauDangDoc([1, 4], 0), cauDangDoc([1, 4], 1), cauDangDoc([1, 4], 3.9), cauDangDoc([1, 4], 99)], [-1, 0, 0, 1]); assert.ok(uocGiay(c) > 1);
  });
});

describe('Cảnh', () => {
  it('màu trời liền mạch qua mọi phút, kể cả lúc nửa đêm', () => {
    for (let m = 0; m < 1440; m++) { const a = mauGio(m / 60).flat(), b = mauGio(((m + 1) % 1440) / 60).flat(); a.forEach((v, i) => assert.ok(Math.abs(v - b[i]!) < 0.06, `phút ${m}, kênh ${i}`)); }
  });
  it('điểm bấm nằm đúng chỗ trên khung 16:9 và không lệch khi khung rộng hơn', () => {
    for (const k of MA_CANH) { const [x, y] = viTriTrenKhung(k, 0.3, 0.6, 1600, 900); assert.ok(Math.abs(x - 30) < 1e-6 && Math.abs(y - 60) < 1e-6); }
    assert.equal(viTriTrenKhung('phong', 0.3, 0.6, 2400, 900)[0], 30);
  });
});

describe('Tiếng nền', () => {
  it('tên lớp ở giao diện trùng đúng tên lớp trong bộ tổng hợp; nhóm phủ đủ, không trùng', () => {
    assert.deepEqual([...MA_LOP].sort(), [...(MA_LOP_AM as string[])].sort());
    assert.deepEqual(NHOM.flatMap((n) => n.lop).sort(), [...MA_LOP].sort());
    for (const b of [...BO_SAN.map((x) => x.muc), ...Object.values(TIENG_CANH)]) assert.ok(bangNhau(b, docMuc(b)));
    assert.ok((tiengTheo('ho', 'mua').mua ?? 0) > 0 && !(tiengTheo('ho', 'quang').mua ?? 0));
  });
  it('mức lưu hỏng thì bỏ', () => assert.deepEqual(docMuc({ mua: 0.333, la_ma: 1, sam: 5, gio: 'to', bien: 0 }), { mua: 0.33 }));
  for (const k of [...MA_LOP]) it(`${k}: có tiếng, không vỡ, không lệch, không số hỏng`, () => {
    const b = new BoTron(48000, 99), n = 48000 * (k === 'sam' ? 40 : 12), L = new Float32Array(n), R = new Float32Array(n);
    b.muc({ [k]: 1 });
    for (let i = 0; i < n; i += 128) b.chay(L.subarray(i, i + 128), R.subarray(i, i + 128));
    let dinh = 0, tong = 0, e = 0; for (let i = 0; i < n; i++) { const v = L[i]!; assert.ok(Number.isFinite(v) && Number.isFinite(R[i]!)); dinh = Math.max(dinh, Math.abs(v), Math.abs(R[i]!)); tong += v; e += v * v; }
    assert.ok(dinh <= 0.8901, `đỉnh ${dinh}`); assert.ok(Math.abs(tong / n) < 0.004, `lệch ${tong / n}`); assert.ok(Math.sqrt(e / n) > 0.002, 'im'); assert.ok(CAN[k] > 0);
  });
  it('bật hết 20 lớp vẫn không quá −1 dB; tắt hết thì về im hẳn', () => {
    const b = new BoTron(48000, 5), L = new Float32Array(128), R = new Float32Array(128); let dinh = 0, con = true;
    b.muc(Object.fromEntries(MA_LOP.map((k) => [k, 1]))); for (let i = 0; i < 2000; i++) { b.chay(L, R); for (const v of L) dinh = Math.max(dinh, Math.abs(v)); }
    assert.ok(dinh > 0.3 && dinh <= 0.8901); b.muc({}); for (let i = 0; i < 6000 && con; i++) con = b.chay(L, R); assert.equal(con, false); assert.ok(L.every((v) => v === 0));
  });
  it('có giọng nói thì nhỏ còn khoảng 1/5', () => {
    const rms = (nho: number) => { const b = new BoTron(48000, 5), L = new Float32Array(128), R = new Float32Array(128); b.muc({ hong: 1 }); b.datNho(nho); let e = 0; for (let i = 0; i < 3000; i++) { b.chay(L, R); if (i > 2000) for (const v of L) e += v * v; } return Math.sqrt(e); };
    assert.ok(Math.abs(rms(0.2) / rms(1) - 0.2) < 0.01);
  });
  it('tin YouTube: phát / dừng / của nơi khác', () => {
    const y = 'https://www.youtube.com';
    assert.deepEqual([trangThaiYouTube(y, '{"event":"onStateChange","info":1}'), trangThaiYouTube(y, '{"event":"infoDelivery","info":{"playerState":2}}'), trangThaiYouTube(y, '{"event":"infoDelivery","info":{"currentTime":2}}'), trangThaiYouTube('https://xau.example', '{"event":"onStateChange","info":1}'), trangThaiYouTube(y, 'x')], [true, false, null, null, null]);
  });
  it('hai bên cùng trỏ một tệp âm thanh', () => assert.match(readFileSync(new URL('./mayTieng.ts', import.meta.url), 'utf8'), /'\/tieng-nen\/lop-v1\.js'/));
});
