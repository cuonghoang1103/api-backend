/** npx tsx --test tools/long-tieng-tram/thuatToan.test.ts */
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  banDo, chiaDoan, chuoiAtempo, demPhanXa, duongBaoGoc, heSoGocKhiNoi, keHoachKeoAm, locGiongGoc, noiCheoDau, soCatGiuaCau, TRAN_CAU, chuan, datChuan, demTu, diemKhop, doDaiKhaNghi, dongSrt, gopCau, kheCau, lapKeHoach, lcsTiLe, mocSrt,
  NGHI_CAU, NGHI_PHAY, NHIP, nghiSauCau, doNhip, nganSachDich, canDichGon, demAmTiet, tachCauViet, tachDoanDai, tenKetQua, totHon, banCanDung, chiaLoDich, nguCanhTruoc, mauTuDien, dungLuongCan, type Cau, type Tu,
} from './thuatToan.ts';

test('tachDoanDai: đoạn 23,5 s có mốc từ ⇒ các mẩu ≤ 8 s, cắt ở dấu câu, không mất chữ (lỗi lượt chạy thử 18/11)', () => {
  // 47 "từ" mỗi từ 0,5 s, dấu phẩy/chấm rải rác — giống đoạn Whisper trả về ở 0:20 của video chạy thử.
  const w: Tu[] = Array.from({ length: 47 }, (_, k) => ({ a: k * 0.5, b: k * 0.5 + 0.45, t: `字${k}${k % 9 === 8 ? '，' : k % 15 === 14 ? '。' : ''}` }));
  const ra = tachDoanDai({ a: 0, b: 23.5, t: w.map((x) => x.t).join(''), w }, 'zh');
  assert.ok(ra.length >= 3);
  for (const d of ra) assert.ok(d.b - d.a <= 8.0001, `mẩu ${d.a}–${d.b} dài quá`);
  assert.equal(ra.map((d) => d.t).join(''), w.map((x) => x.t).join(''), 'không mất / lặp chữ');
  assert.ok(ra.slice(0, -1).every((d) => /[，。]$/.test(d.t)), 'cắt ngay sau dấu câu khi có');
});

test('tachDoanDai: không có dấu câu ⇒ cắt ở khoảng lặng dài nhất; không mốc từ ⇒ chia theo ký tự', () => {
  const w: Tu[] = Array.from({ length: 20 }, (_, k) => ({ a: k * 0.6 + (k >= 12 ? 1 : 0), b: k * 0.6 + 0.5 + (k >= 12 ? 1 : 0), t: 'word' }));
  const ra = tachDoanDai({ a: 0, b: 13, t: '', w }, 'en');
  assert.ok(ra.every((d) => d.b - d.a <= 8.0001));
  assert.ok(ra.some((d) => Math.abs(d.b - (11 * 0.6 + 0.5)) < 1e-9), 'cắt ở khe lặng 1 s');
  const kw = tachDoanDai({ a: 10, b: 30, t: 'Một câu dài. Hai câu dài hơn nữa! Ba câu? Bốn câu cuối cùng.' }, 'en');
  assert.ok(kw.length >= 3 && kw.every((d) => d.b - d.a <= 8.0001));
  assert.equal(kw[0]!.a, 10);
  assert.equal(kw.at(-1)!.b, 30);
  assert.deepEqual(tachDoanDai({ a: 0, b: 5, t: 'ngắn' }, 'en'), [{ a: 0, b: 5, t: 'ngắn' }]);
});

test('gopCau: gom thành câu trọn theo dấu hết câu + khe lặng ≥ 0,8 s; khe tối thiểu 0,8 s', () => {
  const caus = gopCau([
    { a: 0, b: 1, t: 'hello' }, { a: 1.2, b: 2, t: 'world.' }, { a: 2.1, b: 3, t: 'Next' }, { a: 5, b: 6, t: 'far' },
  ], 'en');
  assert.deepEqual(caus.map((c) => c.src), ['hello world.', 'Next', 'far']);
  assert.equal(kheCau(caus, 1, 10), 5 - 2.1 - 0.15);
  assert.equal(kheCau([{ i: 0, a: 9.5, b: 9.9, src: 'x' }], 0, 9.9), 0.8);
});

test('gopCau: đoạn Whisper ngắt GIỮA câu (lỗi thật "Docker in 100 Seconds" 14/12) ⇒ câu ra không còn bị cắt giữa câu', () => {
  // Đúng kiểu Whisper trả: đoạn theo hơi thở, câu kết thúc ở GIỮA đoạn. Mỗi từ 0,3 s, liền nhau.
  const doanChu = [
    'Docker, a tool that can package software into containers that run reliably in any environment.',
    "But what is a container and why do you need one? Let's imagine you built an app with COBOL. You want to share this app with your friend, but he has an",
    'entirely different system. The problem becomes, how do we replicate the environment our software',
    'needs on any machine? One way to package an app is with a virtual machine, where the hardware is',
    'simulated, then installed with the required OS and dependencies. This allows us to run multiple',
    'apps on the same infrastructure. However, because each VM is running its own operating system,',
    'they tend to be bulky and slow.',
  ];
  let t = 0;
  const doan = doanChu.map((chu) => {
    const w: Tu[] = chu.split(' ').map((x) => { const a = t; t += 0.3; return { a, b: a + 0.28, t: x }; });
    return { a: w[0]!.a, b: w.at(-1)!.b, t: chu, w };
  });
  assert.equal(soCatGiuaCau(doanChu), 5, 'đầu vào: 5/7 đoạn Whisper bị cắt giữa câu');
  const caus = gopCau(doan, 'en');
  assert.equal(soCatGiuaCau(caus.map((c) => c.src)), 0, `còn câu cắt giữa: ${JSON.stringify(caus.map((c) => c.src))}`);
  assert.equal(caus.map((c) => c.src).join(' '), doanChu.join(' '), 'không mất / lặp chữ');
  assert.ok(caus.every((c) => c.b - c.a <= TRAN_CAU + 1e-6));
  assert.ok(caus.every((c, k) => c.i === k && (k === 0 || c.a >= caus[k - 1]!.b - 1e-9)), 'mốc tăng dần, không chồng');
  // Không có mốc từ: vẫn tách được ở dấu hết câu bên trong đoạn (giờ chia theo ký tự).
  const khongTu = gopCau(doan.map(({ a, b, t: chu }) => ({ a, b, t: chu })), 'en');
  assert.equal(soCatGiuaCau(khongTu.map((c) => c.src)), 0);
  assert.equal(khongTu.map((c) => c.src).join(' '), doanChu.join(' '));
});

test('gopCau: không ngắt ở chữ viết tắt (U.S. army), ngắt ở khe lặng dài, câu > 15 s mới chia (ở dấu phẩy)', () => {
  const tu = (ds: string[], a0: number, buoc = 0.4): Tu[] => ds.map((x, k) => ({ a: a0 + k * buoc, b: a0 + k * buoc + 0.35, t: x }));
  const w1 = tu('The U.S. army uses it. Done'.split(' '), 0);
  const c1 = gopCau([{ a: 0, b: 3, t: '', w: w1 }], 'en');
  assert.deepEqual(c1.map((c) => c.src), ['The U.S. army uses it.', 'Done']);
  const w2 = [...tu(['no', 'punctuation', 'here'], 0), ...tu(['after', 'a', 'pause'], 3)];
  assert.deepEqual(gopCau([{ a: 0, b: 5, t: '', w: w2 }], 'en').map((c) => c.src), ['no punctuation here', 'after a pause']);
  const dai = Array.from({ length: 60 }, (_, k) => (k % 10 === 9 ? `w${k},` : `w${k}`));
  dai[59] = 'end.';
  const c3 = gopCau([{ a: 0, b: 24, t: '', w: tu(dai, 0) }], 'en');
  assert.ok(c3.length >= 2 && c3.every((c) => c.b - c.a <= TRAN_CAU + 1e-6));
  assert.ok(c3.slice(0, -1).every((c) => c.src.endsWith(',')), 'chia ở dấu phẩy');
});

test('keHoachKeoAm: mốc mẫu cộng dồn khớp hình, đoạn kéo dài (kể cả giữ khung) kéo cho ĐỦ chứ không để lặng', () => {
  const doan = chiaDoan([{ a: 12.6, b: 16.6, f: 1.2, g: 0 }, { a: 30, b: 31, f: 2, g: 0.5 }], 40);
  const kh = keHoachKeoAm(doan, 30, 44100);
  assert.equal(kh.length, 5);
  kh.forEach((d, k) => { if (k) assert.equal(d.dau, kh[k - 1]!.dau + kh[k - 1]!.mau, 'các đoạn liền nhau, không hở mẫu nào'); });
  const tong = kh.at(-1)!.dau + kh.at(-1)!.mau;
  assert.ok(Math.abs(tong / 44100 - banDo([{ a: 12.6, b: 16.6, f: 1.2, g: 0 }, { a: 30, b: 31, f: 2, g: 0.5 }], 40)) < 1 / 30 + 1e-6);
  assert.equal(kh[0]!.tempo, 1);
  assert.ok(Math.abs(kh[1]!.tempo - 1 / 1.2) < 0.01);
  assert.ok(Math.abs(kh[3]!.tempo - 1 / 2.5) < 0.01, 'giữ khung 0,5 s ⇒ kéo 2,5 lần, không chèn lặng');
  assert.ok(kh.every((d) => d.t > (doan[kh.indexOf(d)]!.b - doan[kh.indexOf(d)]!.a)), 'có phần dư để nối chéo');
  assert.equal(chuoiAtempo(1), '');
  assert.equal(chuoiAtempo(0.4), 'atempo=0.5,atempo=0.80000');
  assert.equal(chuoiAtempo(0.83333), 'atempo=0.83333');
});

test('demPhanXa + noiCheoDau: hụt thì đệm bằng đuôi chạy ngược (không mẫu 0), nối chéo đi từ đoạn trước sang đoạn sau', () => {
  const p = Int16Array.from([10, 11, 20, 21, 30, 31]); // 3 khung stereo
  assert.deepEqual([...demPhanXa(p, 2)], [10, 11, 20, 21]);
  assert.deepEqual([...demPhanXa(p, 5)], [10, 11, 20, 21, 30, 31, 30, 31, 20, 21]);
  assert.ok(!demPhanXa(p, 12).some((x) => x === 0), 'đệm dài hơn cả nguồn vẫn không có mẫu 0');
  const truoc = Int16Array.from([1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000]);
  const sau = new Int16Array(12);
  noiCheoDau(truoc, sau, 4);
  assert.ok(sau[0]! > sau[2]! && sau[2]! > sau[4]! && sau[4]! > sau[6]! && sau[6]! > 0, 'giảm dần từ mức đoạn trước');
  assert.equal(sau[8], 0);
});

test('giọng gốc: −30 dB dưới giọng Việt khi đang đọc, mức đặt ở khoảng nghỉ, chuyển mượt', () => {
  // dải giọng gốc −20 LUFS, giọng Việt −16 ⇒ cần −46 LUFS ⇒ hệ số 10^(−26/20) ≈ 0,0501
  assert.ok(Math.abs(heSoGocKhiNoi(-20, 0.15) - 0.0501) < 0.0005);
  assert.equal(heSoGocKhiNoi(-60, 0.15), 0.15, 'không bao giờ to hơn mức lúc nghỉ');
  assert.equal(heSoGocKhiNoi(-20, 0.15, 20), 0.15, 'chỉnh còn −20 dB ⇒ 0,158 > mức nghỉ ⇒ chặn ở mức nghỉ');
  const bao = duongBaoGoc([{ batDau: 1, giay: 2 }, { batDau: 3.3, giay: 1 }], 6, 0.15, 0.05, 1000);
  assert.equal(bao.length, 6000);
  assert.ok(Math.abs(bao[500]! - 0.15) < 1e-6, 'trước câu: mức nghỉ');
  assert.ok(Math.abs(bao[2000]! - 0.05) < 1e-6 && Math.abs(bao[960]! - 0.05) < 1e-6, 'trong câu (lùi trước 50 ms): mức khi nói');
  assert.ok(bao[900]! > 0.05 && bao[900]! < 0.15, 'dốc chuyển 80 ms');
  assert.ok(bao[3200]! > 0.05 && bao[3200]! < 0.149, 'khe ngắn giữa hai câu: không kịp lên lại hẳn');
  assert.ok(Math.abs(bao[5000]! - 0.15) < 1e-6);
  for (let i = 1; i < bao.length; i++) assert.ok(Math.abs(bao[i]! - bao[i - 1]!) < 0.004, 'không có bước nhảy');
  assert.deepEqual(locGiongGoc(3, null, 0.15), ['[3:a]volume=0.15[g]']);
  assert.ok(locGiongGoc(3, 4, 0.15).join(';').includes('[g0][gb]amultiply[g]'));
});

test('tachCauViet: ≤ 130 ký tự giữ nguyên; dài ⇒ tách ở . ? ! ; : trước, rồi dấu phẩy; lặng 0,4 / 0,18 s', () => {
  assert.deepEqual(tachCauViet('Câu ngắn thôi.'), [{ t: 'Câu ngắn thôi.', nghi: 0 }]);
  const dai = 'Bo mạch chủ này dùng chipset B650, hỗ trợ PCIe 5.0 cho khe M.2 chính, và có tám pha VRM cho CPU. ' +
    'Nhưng điểm đáng chú ý nhất là phần tản nhiệt; nó phủ kín cả vùng cấp điện, giúp máy chạy mát hơn khi ép xung lâu dài.';
  const m = tachCauViet(dai);
  assert.ok(m.length >= 2);
  assert.ok(m.every((x) => x.t.length <= 130), m.map((x) => x.t.length).join(','));
  assert.equal(m.map((x) => x.t).join(' '), dai.trim(), 'ghép lại đúng nguyên câu');
  assert.equal(m[0]!.t.endsWith('CPU.'), true);
  assert.equal(m[0]!.nghi, NGHI_CAU);
  assert.equal(m.at(-1)!.nghi, 0);
  // Câu 314 ký tự kiểu lỗi thật: chỉ có dấu phẩy ⇒ tách ở phẩy, lặng 0,18 s
  const phay = Array.from({ length: 12 }, (_, k) => `vế thứ ${k + 1} nói về linh kiện`).join(', ') + '.';
  const mp = tachCauViet(phay);
  assert.ok(phay.length > 300 && mp.length >= 3);
  assert.ok(mp.every((x) => x.t.length <= 130));
  assert.ok(mp.slice(0, -1).every((x) => x.nghi === NGHI_PHAY));
  // Không dấu nào ⇒ cắt ở dấu cách, không cắt giữa từ
  const tron = Array.from({ length: 40 }, () => 'chữ').join(' ');
  const mt = tachCauViet(tron, 50);
  assert.ok(mt.every((x) => x.t.length <= 50 && !x.t.startsWith(' ')));
  assert.equal(mt.map((x) => x.t).join(' '), tron);
});

test('chấm điểm: chuẩn hoá, khoan dung số + từ tiếng Anh, câu sai rõ thì điểm thấp', () => {
  assert.equal(chuan('  Xin CHÀO, thế giới!! '), 'xin chào thế giới');
  assert.equal(lcsTiLe('abc', 'abc'), 1);
  assert.equal(lcsTiLe('', 'abc'), 0);
  assert.equal(diemKhop('Xin chào thế giới', ['xin chào, thế giới.']), 1);
  assert.ok(diemKhop('dùng use state để lưu', ['dùng useState để lưu']) >= 0.99, 'useState ≈ use state');
  assert.ok(diemKhop('khe m 2 chính', ['khe M.2 chính']) >= 0.99);
  const docSo = (s: string) => s.replace(/\b5\b/g, 'năm');
  assert.ok(diemKhop('pci e năm chấm không', ['PCIe 5 chấm không'], docSo) >= 0.95, 'số viết khác dạng vẫn khớp');
  assert.ok(diemKhop('hôm nay trời mưa to quá', ['bo mạch chủ dùng chipset B650']) < 0.6);
  assert.ok(diemKhop('', ['abc']) === 0);
});

test('độ dài khả nghi + chọn bản đọc tốt nhất', () => {
  assert.equal(demTu('Bo mạch chủ, B650!'), 4);
  assert.match(doDaiKhaNghi(0.5, 'một hai ba bốn năm sáu bảy tám')!, /ngắn/);
  assert.match(doDaiKhaNghi(30, 'một hai ba bốn')!, /dài/);
  assert.equal(doDaiKhaNghi(3, 'một hai ba bốn năm sáu bảy tám'), null);
  const a = { seed: 42, diem: 0.95, giay: 3, khaNghi: null };
  const b = { seed: 7, diem: 0.99, giay: 30, khaNghi: 'dài' };
  assert.ok(totHon(a, b), 'độ dài hợp lý thắng điểm cao');
  assert.ok(!totHon(b, a));
  assert.ok(totHon({ ...a, diem: 0.97 }, a));
  assert.ok(datChuan(a) && !datChuan(b) && !datChuan({ ...a, diem: 0.8 }));
});

const caus: Cau[] = [
  { i: 0, a: 1, b: 3, src: 'a' },
  { i: 1, a: 4, b: 6, src: 'b' },
  { i: 2, a: 7, b: 9, src: 'c' },
];

test('kế hoạch tang-toc = bản mẫu: nhanh tới 1,3×, video giữ nguyên', () => {
  const k = lapKeHoach(caus, [2, 5, 1], 10, 'tang-toc');
  assert.equal(k.cuaSo.length, 0);
  assert.equal(k.tongRa >= 10, true);
  assert.ok(Math.abs(k.dat[1]!.tempo - 1.3) < 1e-9);
  assert.equal(k.soDocNhanh, 1);
});

test('kế hoạch cho-giong: nghỉ theo ngữ pháp; thiếu chỗ ⇒ lấn → giãn hình ≤ 8 % → tăng tốc ≤ 1,12× → giữ khung; ghi chiến lược', () => {
  const k = lapKeHoach(caus, [2, 5, 1], 10, 'cho-giong', 25);
  assert.ok(k.dat.every((d) => d.tempo <= NHIP.tocGiong + 1e-9));
  assert.ok(k.cuaSo.every((w) => w.f <= NHIP.gianHinh + 1e-9));
  // không câu nào đè câu trước, và cách nhau ≥ khoảng nghỉ đã định
  for (let x = 1; x < k.dat.length; x++) { const p = k.dat[x - 1]!, c = k.dat[x]!; assert.ok(c.batDau >= p.batDau + p.giay + p.nghi! - 1e-9); }
  // câu 1 (5 s trong khe 3 s) phải dùng nhiều biện pháp theo ĐÚNG thứ tự, tăng tốc không đứng trước giãn hình
  const cl = k.dat[1]!.chienLuoc!;
  const thuTu = ['lan', 'gian-hinh', 'nghi-san', 'tang-toc', 'giu-khung'];
  assert.deepEqual(cl, thuTu.filter((x) => cl.includes(x as never)));
  assert.ok(cl.includes('gian-hinh') && cl.includes('tang-toc'));
  // độ dài ra của cửa sổ là bội số khung hình (ghép đoạn không trôi)
  for (const w of k.cuaSo) { const ra = (w.b - w.a) * w.f + w.g; assert.ok(Math.abs(ra * 25 - Math.round(ra * 25)) < 1e-6); }
  assert.ok(Math.abs(k.tongRa - (10 + k.giayKeoDai)) < 0.31);
  // câu vừa khe ⇒ 'vua', không tăng tốc, đúng mốc hình
  const v = lapKeHoach([{ i: 0, a: 0, b: 2, src: 'x', vi: 'Xin chào.' }, { i: 1, a: 3, b: 5, src: 'y', vi: 'Tạm biệt.' }], [1.5, 1.5], 6, 'cho-giong', 25);
  assert.deepEqual(v.dat.map((d) => d.chienLuoc), [['vua'], ['vua']]);
  assert.equal(v.cuaSo.length, 0);
  assert.equal(v.soDocNhanh, 0);
});

test('nhịp: cuối câu nghỉ 300–450 ms, phẩy 120–220 ms, chuyển ý ~600 ms — tính từ cuối giọng, không theo mốc gốc', () => {
  assert.ok(NHIP.hetCau >= 0.3 && NHIP.hetCau <= 0.45);
  assert.ok(NHIP.phay >= 0.12 && NHIP.phay <= 0.22);
  assert.equal(nghiSauCau('Đây là một câu trọn.'), NHIP.hetCau);
  assert.equal(nghiSauCau('Bạn có biết không?”'), NHIP.hetCau);
  assert.equal(nghiSauCau('vế đầu của câu,'), NHIP.phay);
  assert.equal(nghiSauCau('câu bị tách không dấu'), NHIP.phay);
  assert.equal(nghiSauCau('Hết một ý.', 1.5), NHIP.chuyenY);
  // Ba câu NỐI SÁT nhau ở nguồn (người gốc nói liền) và câu Việt dài vừa khít khe: bản cũ để cách 0,12 s; nay ≥ 0,38 s.
  const cs = [0, 1, 2].map((i) => ({ i, a: i * 3, b: i * 3 + 3, src: 'A sentence.', vi: 'Một câu tiếng Việt dài vừa khít khe.' }));
  const k = lapKeHoach(cs, [2.8, 2.8, 2.8], 9, 'cho-giong', 30);
  const cau = k.dat.map((d, x) => ({ a: d.batDau, b: d.batDau + d.giay, vi: cs[x]!.vi, tempo: d.tempo }));
  const n = doNhip(cau);
  assert.equal(n.soRanhCau, 2);
  assert.equal(n.ranhCauNghiDuoi200, 0);
  assert.ok(n.nghiCauTrungVi >= 0.3);
  assert.equal(n.soTangToc, 0, 'thiếu 0,18 s mỗi câu ⇒ giãn hình (≤ 8 %) là đủ, không tăng tốc giọng');
  assert.ok(k.dat.slice(0, 2).every((d) => d.chienLuoc!.includes('gian-hinh')));
});

test('nhịp: câu ngắn mượn chỗ trống của câu kế (lấn) thay vì giãn hình hay tăng tốc', () => {
  const cs = [{ i: 0, a: 0, b: 2, src: 'A.', vi: 'Câu một hơi dài.' }, { i: 1, a: 2, b: 6, src: 'B.', vi: 'Câu hai ngắn.' }];
  const k = lapKeHoach(cs, [2.2, 1.5], 6, 'cho-giong', 30);
  assert.deepEqual(k.dat[0]!.chienLuoc, ['lan']);
  assert.equal(k.cuaSo.length, 0);
  assert.equal(k.soDocNhanh, 0);
  assert.ok(k.dat[1]!.tre! > 0.5 && k.dat[1]!.tre! <= NHIP.treToiDa);
});

test('dịch gọn: ngân sách = khe trừ phần nghỉ; chỉ câu dự đoán vượt > 8 % mới xin dịch lại', () => {
  const ns = nganSachDich(5, 0.38, 3.2);
  assert.equal(ns.amTiet, Math.floor(4.62 * 3.2));
  assert.equal(ns.toiDa, Math.round(ns.amTiet * 4.4));
  assert.equal(demAmTiet('Docker là một công cụ, chạy 100 container.'), 10);
  const cs = [
    { i: 0, a: 0, b: 3, src: 'x.', vi: 'Một câu rất ngắn.' },
    { i: 1, a: 3, b: 6, src: 'y.', vi: 'Câu này thì dài hơn hẳn so với khe ba giây của nó nên chắc chắn đọc không kịp đâu.' },
  ];
  const can = canDichGon(cs, 6, 3.2);
  assert.deepEqual(can.map((x) => x.i), [1]);
  assert.ok(can[0]!.amTiet < can[0]!.coAmTiet);
});

test('đo nhịp: đếm ranh giới câu nghỉ < 200 ms, phân bố âm tiết/giây, số câu tăng tốc', () => {
  const n = doNhip([
    { a: 0, b: 2, vi: 'Một hai ba bốn năm sáu.', tempo: 1 },          // 3 âm tiết/s
    { a: 2.1, b: 4.1, vi: 'Một hai ba bốn năm sáu,', tempo: 1.08 },   // nghỉ trước 0,1 s (sau câu trọn) ⇒ đếm
    { a: 4.15, b: 6.15, vi: 'Một hai ba bốn năm sáu bảy tám chín mười mười một mười hai.', tempo: 1 }, // sau dấu phẩy ⇒ không tính là ranh câu
    { a: 6.6, b: 8.6, vi: 'Một hai ba bốn năm sáu.' },
  ]);
  assert.equal(n.soRanhCau, 2);
  assert.equal(n.ranhCauNghiDuoi200, 1);
  assert.equal(n.soTangToc, 1);
  assert.equal(n.tempoLonNhat, 1.08);
  assert.equal(n.amTietGiay.tong, 4);
  assert.equal(n.amTietGiay.trongDai, 3);
});

test('banDo + chiaDoan: đoạn liền nhau phủ kín, ánh xạ tăng dần', () => {
  const cs = [{ a: 2, b: 4, f: 1.5, g: 0.5 }];
  assert.equal(banDo(cs, 1), 1);
  assert.equal(banDo(cs, 3), 3.5);
  assert.equal(banDo(cs, 4), 5.5);
  assert.equal(banDo(cs, 6), 7.5);
  assert.deepEqual(chiaDoan(cs, 6), [{ a: 0, b: 2, f: 1, g: 0 }, cs[0], { a: 4, b: 6, f: 1, g: 0 }]);
});

test('phụ đề + tên kết quả đúng hợp đồng', () => {
  assert.equal(mocSrt(3725.5), '01:02:05,500');
  assert.equal(dongSrt([{ a: 0, b: 1.2, t: 'Xin chào' }]), '1\n00:00:00,000 --> 00:00:01,200\nXin chào\n');
  const t = tenKetQua('Bo mạch chủ: B650/X670?', 'zh', 0.15);
  assert.equal(t.vi, 'Bo mạch chủ B650 X670 [VI].mp4');
  assert.equal(t['vi-goc'], 'Bo mạch chủ B650 X670 [VI + giọng gốc 15%].mp4');
  assert.equal(t['srt-vi'], 'Bo mạch chủ B650 X670.vi.srt');
  assert.equal(t['srt-goc'], 'Bo mạch chủ B650 X670.zh.srt');
});

test('banCanDung: Xuất ra cả hai / chỉ giọng Việt / chỉ song ngữ; thiếu hoặc lạ ⇒ cả hai', () => {
  assert.deepEqual(banCanDung('ca-hai'), [['vi', false], ['vi-goc', true]]);
  assert.deepEqual(banCanDung(undefined), [['vi', false], ['vi-goc', true]], 'web cũ không gửi trường ⇒ như trước');
  assert.deepEqual(banCanDung('la'), [['vi', false], ['vi-goc', true]]);
  assert.deepEqual(banCanDung('vi'), [['vi', false]]);
  assert.deepEqual(banCanDung('vi-goc'), [['vi-goc', true]]);
});

test('chiaLoDich: theo SỐ CÂU và SỐ KÝ TỰ; câu quá dài đứng riêng; không mất câu', () => {
  const caus = Array.from({ length: 10 }, (_, i) => ({ src: 'x'.repeat(i === 4 ? 900 : 100) }));
  const lo = chiaLoDich(caus, { toiDaCau: 3, toiDaKyTu: 500 });
  assert.deepEqual(lo, [[0, 1, 2], [3], [4], [5, 6, 7], [8, 9]]);
  assert.deepEqual(lo.flat(), caus.map((_, i) => i));
  const ngan = chiaLoDich(Array.from({ length: 100 }, () => ({ src: 'ab' })));
  assert.deepEqual(ngan.map((l) => l.length), [40, 40, 20], 'mặc định 40 câu/lô');
  assert.deepEqual(chiaLoDich([]), []);
});

test('nguCanhTruoc: ~6 câu Việt liền trước, bỏ câu chưa dịch', () => {
  const caus = Array.from({ length: 10 }, (_, i) => ({ vi: i === 7 ? undefined : `c${i}` }));
  assert.deepEqual(nguCanhTruoc(caus, 9), ['c2', 'c3', 'c4', 'c5', 'c6', 'c8']);
  assert.deepEqual(nguCanhTruoc(caus, 0), []);
  assert.deepEqual(nguCanhTruoc(caus, 3, 2), ['c1', 'c2']);
});

test('mauTuDien: ngắn ⇒ toàn bộ; dài ⇒ rải đều đầu→cuối, ưu tiên câu có thuật ngữ, trong trần ký tự, giữ thứ tự', () => {
  assert.deepEqual(mauTuDien([{ src: 'a' }, { src: 'b' }]), ['a', 'b']);
  // 3 giờ ~ 3000 câu ⇒ ~70k ký tự
  const dai = Array.from({ length: 3000 }, (_, i) => ({ src: i % 10 === 0 ? `câu ${i} nói về Docker` : `câu thường ${'x'.repeat(20)}` }));
  const m = mauTuDien(dai, 6000, 200);
  assert.ok(m.join('').length <= 6000);
  assert.ok(m.length <= 200 && m.length > 50, String(m.length));
  const so = m.filter((s) => s.includes('Docker')).map((s) => Number(s.split(' ')[1]));
  assert.ok(so.length >= m.length / 2, 'ưu tiên câu có thuật ngữ');
  assert.ok(so[0]! < 300 && so.at(-1)! > 2600, 'rải tới cuối video, không chỉ đầu');
  assert.deepEqual(so, [...so].sort((a, b) => a - b), 'giữ thứ tự gốc');
});

test('dungLuongCan: video 3 giờ 4 GB cần ~ 3×4 + 6,9 + 2 GB', () => {
  assert.equal(dungLuongCan(3 * 3600, 4e9), Math.round(12e9 + 3 * 2.3e9 + 2e9));
  assert.ok(dungLuongCan(600, 1e8) < 3e9);
});
