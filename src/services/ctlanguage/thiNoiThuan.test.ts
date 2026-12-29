/**
 * npx tsx --test src/services/ctlanguage/thiNoiThuan.test.ts
 * Thi nói với giám khảo AI — luật thuần + MỌI đề trong repo (đề nói IELTS sinh từ web, HSKK dựng từ đề phòng thi).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { napDe } from './thi.js';
import { napDeNoi } from './thiNoi.js';
import path from 'node:path';
import { kiemDe, soDeIeltsApp, tatCaCau } from './thiThuan.js';
import fs from 'node:fs';
import {
  chuHanDau, deBaiChamJpd, deNoiHskk, deNoiIelts, deNoiJpd, diemNhacLai, doKhopNhacLai, docChamHskk, docChamJpd, kiemDeNoi,
  sachBanGhiNoi, tomTatDeNoi, tongHskk,
  type CauJpd, type NguonNoiIelts, type NguonNoiJpd,
} from './thiNoiThuan.js';

const NGUON: NguonNoiIelts = {
  moTa: 'Part 1: food', phut: 12,
  part1: [{ chuDe: 'Food', cau: ['What do you usually eat for breakfast?', 'Do you like cooking?'] }, { chuDe: 'Travel', cau: ['How do you get to school?'] }],
  part2: { cueCard: 'Describe a meal you enjoyed.\n\nYou should say:\n• where you had it\n• who you were with\n\nand explain why you enjoyed it.', goiY: [], cauChot: ['Do you often eat there?'] },
  part3: [{ chuDe: 'Eating habits', cau: ['Why do people eat out more today?', 'Is fast food a problem?'] }],
};

test('IELTS: kịch bản đúng thứ tự Part 1 → thẻ đề (60 s chuẩn bị) → nói dài 120 s → câu chốt → Part 3 → lời kết', () => {
  const de = deNoiIelts(9, 'band 5', NGUON, 'noi-x');
  assert.deepEqual(kiemDeNoi(de), []);
  assert.deepEqual(de.buoc.map((b) => `${b.phan}:${b.kieu}`), ['p1:hoi', 'p1:hoi', 'p1:hoi', 'p1:hoi', 'p2:the', 'p2:noiDai', 'p2:hoi', 'p3:hoi', 'p3:hoi', 'p3:ket']);
  assert.equal(de.buoc[0]!.khongCham, true);
  assert.match(de.buoc[1]!.loi, /Let's talk about food\. What do you usually eat/);
  assert.equal(de.buoc[1]!.hoi, 'What do you usually eat for breakfast?');
  assert.match(de.buoc[3]!.loi, /^Now let's talk about travel\./);
  const the = de.buoc[4]!;
  assert.equal(the.giayChuanBi, 60);
  assert.equal(the.giayNoi, 0);
  assert.equal(the.the!.de, 'Describe a meal you enjoyed.');
  assert.deepEqual(the.the!.goiY, ['where you had it', 'who you were with', 'and explain why you enjoyed it.']);
  assert.equal(de.buoc[5]!.giayNoi, 120);
  assert.equal(de.phan.find((p) => p.id === 'p1')!.giayToiDa, 300);
  assert.equal(tomTatDeNoi(de).soCau, 7); // không tính câu hỏi tên, thẻ đề, lời kết
});

test('đề IELTS trong repo: giám khảo nói tên chủ đề Part 1 đủ từ hạn định ("your hometown", không phải "hometown")', () => {
  const noi = napDeNoi();
  const loi = (so: number) => noi.get(`ielts-noi-de-${so}`)!.buoc.filter((b) => b.phan === 'p1').map((b) => b.loi).join('\n');
  assert.match(loi(1), /Let's talk about your daily routine\./);
  assert.match(loi(1), /let's talk about your family\./);
  assert.match(loi(2), /let's talk about the weather\./);
  assert.match(loi(4), /let's talk about your hometown\./);
  for (const [id, d] of noi) for (const b of d.buoc) assert.doesNotMatch(b.loi ?? '', /talk about (daily routine|family|weather|hometown)\./i, id);
});

test('kiemDeNoi bắt: bước lùi phần, thiếu lời kết, lời có thẻ, thẻ đề thiếu thời gian chuẩn bị', () => {
  const de = deNoiIelts(9, 'band 5', NGUON, 'noi-x');
  assert.ok(kiemDeNoi({ ...de, buoc: de.buoc.slice(0, -1) }).some((l) => l.includes('lời kết')));
  assert.ok(kiemDeNoi({ ...de, buoc: de.buoc.map((b, i) => (i === 2 ? { ...b, loi: '[en]Hi[/en]' } : b)) }).some((l) => l.includes('ngoặc vuông')));
  assert.ok(kiemDeNoi({ ...de, buoc: de.buoc.map((b, i) => (i === 4 ? { ...b, giayChuanBi: 0 } : b)) }).some((l) => l.includes('giayChuanBi')));
  assert.ok(kiemDeNoi({ ...de, buoc: de.buoc.map((b, i) => (i === 6 ? { ...b, phan: 'p1' } : b)) }).some((l) => l.includes('thứ tự phần')));
});

test('chuHanDau: lấy phần chữ Hán trước pinyin', () => {
  assert.equal(chuHanDau('请介绍一下你的家人。 Qǐng jièshào — Hãy giới thiệu'), '请介绍一下你的家人。');
  assert.equal(chuHanDau('你喜欢什么运动？为什么？'), '你喜欢什么运动？为什么？');
});

test('doKhopNhacLai: đúng nguyên câu = 1, bỏ dấu câu, thiếu chữ / nói thừa bị trừ, im lặng = 0', () => {
  assert.equal(doKhopNhacLai('今天天气很好', '今天天气很好。'), 1);
  assert.equal(doKhopNhacLai('', '今天天气很好。'), 0);
  const thieu = doKhopNhacLai('今天很好', '今天天气很好。');
  assert.ok(thieu > 0.7 && thieu < 1);
  assert.ok(doKhopNhacLai('今天天气很好我觉得非常非常舒服', '今天天气很好。') < 0.7);
});

test('HSKK: dựng từ đề phòng thi + chấm nhắc lại + gộp điểm 30/30/40', () => {
  const goc = [...napDe().values()].find((d) => d.kyThi === 'HSKK');
  assert.ok(goc, 'repo phải có đề HSKK');
  const de = deNoiHskk(goc!)!;
  assert.deepEqual(kiemDeNoi(de), []);
  const nl = de.buoc.map((b, i) => ({ b, i })).filter((x) => x.b.kieu === 'nhacLai');
  assert.equal(nl.length, 15);
  assert.equal(de.buoc.filter((b) => b.phan === 'p2' && b.kieu === 'hoi').length, 10);
  assert.equal(de.buoc.filter((b) => b.kieu === 'noiDai').length, 2);
  for (const b of de.buoc) assert.ok(!/[A-Za-zÀ-ỹ]/.test(b.loi), `lời giám khảo HSKK chỉ có chữ Hán: ${b.loi}`);
  // Nhắc đúng 12/15 câu, bỏ 3 câu ⇒ 80 điểm, 12 câu khớp.
  const banGhi = sachBanGhiNoi(de, nl.slice(0, 12).map((x) => ({ buoc: x.i, text: x.b.hoi, giay: 4 })));
  assert.deepEqual(diemNhacLai(de, banGhi), { diem: 80, soCau: 15, soKhop: 12 });
  assert.equal(tongHskk(80, 70, 50), 65);
  assert.equal(tongHskk(Number.NaN, 200, -5), 30);
});

test('sachBanGhiNoi: bỏ bước lạ / bước không chờ trả lời, mỗi bước một dòng, kẹp giây', () => {
  const de = deNoiIelts(9, 'band 5', NGUON, 'noi-x');
  const r = sachBanGhiNoi(de, [{ buoc: 1, text: ' a ', giay: 9999 }, { buoc: 1, text: 'b', giay: 3 }, { buoc: 4, text: 'thẻ đề' }, { buoc: 99, text: 'x' }, { buoc: '2', text: 'c' }, null]);
  assert.deepEqual(r, [{ buoc: 1, text: 'b', giay: 3 }, { buoc: 2, text: 'c', giay: 0 }]);
  assert.deepEqual(sachBanGhiNoi(de, 'x'), []);
});

test('docChamHskk: đọc JSON có chữ thừa, kẹp điểm, hỏng ⇒ null', () => {
  const k = docChamHskk('```json\n{"phan2":{"diem":130,"nhanXet":"ổn"},"phan3":{"diem":"45","nhanXet":"ngắn"},"nhanXet":"x","goiY":["a","",1],"loi":[{"goc":"我去学校在","sua":"我在学校","vi":"trật tự"},{"goc":""}]}\n```');
  assert.equal(k!.p2.diem, 100);
  assert.equal(k!.p3.diem, 45);
  assert.deepEqual(k!.goiY, ['a']);
  assert.equal(k!.loi.length, 1);
  assert.equal(docChamHskk('{"phan2":{"diem":50}}'), null);
  assert.equal(docChamHskk('xin lỗi'), null);
});

test('MỌI đề trong repo hợp lệ: đề viết (kiemDe) + đề nói (kiemDeNoi); IELTS đủ MỌI bộ đề web L+R / Writing / Speaking', async () => {
  const de = napDe();
  const noi = napDeNoi();
  for (const d of de.values()) assert.deepEqual(kiemDe(d), [], d.id);
  for (const d of noi.values()) assert.deepEqual(kiemDeNoi(d), [], d.id);
  // Nguồn sự thật = BO_DE của web (29/11/2026: trước đó app chỉ có 5/13 bộ vì danh sách chép tay). Đường dẫn ghép chuỗi
  // để tsc của backend không kéo cây frontend vào.
  const nguon = path.join(process.cwd(), 'frontend/src/app/language/[code]/ielts/thi-may/de/index.ts');
  const { BO_DE } = (await import(nguon)) as { BO_DE: { id: string; so: number; ten: string }[] };
  assert.ok(BO_DE.length >= 13, `web có ${BO_DE.length} bộ`);
  const daCo = new Set<number>();
  for (const b of BO_DE) {
    const so = soDeIeltsApp(b);
    assert.ok(!daCo.has(so), `soDeIeltsApp trùng ở ${b.id}`);
    daCo.add(so);
    const lr = de.get(`ielts-de-${so}`);
    assert.ok(lr, `ielts-de-${so} (${b.id}) — chạy: npx tsx scripts/ctlanguage-ielts-tu-web.mts`);
    assert.equal(tatCaCau(lr!).length, 80);
    assert.ok(lr!.phan.every((p) => p.band?.length), 'Listening/Reading có bảng quy band');
    assert.equal(lr!.thuTu, b.so, `${lr!.id}: thứ tự theo web`);
    assert.ok(lr!.ten.endsWith(b.ten), `${lr!.id}: tên theo web (${lr!.ten} ≠ …${b.ten})`);
    assert.equal(tatCaCau(de.get(`ielts-viet-de-${so}`)!).filter((x) => x.cau.kieu === 'viet').length, 2);
    assert.ok(noi.get(`ielts-noi-de-${so}`), `ielts-noi-de-${so}`);
  }
  // Mã cũ (lịch sử thi trỏ vào) giữ nguyên.
  assert.deepEqual([{ id: 'bo-01', so: 1 }, { id: 'bo-00', so: 0 }, { id: 'bo-06', so: 6 }, { id: 'bo-04', so: 4 }, { id: 'bo-07', so: 7 }].map(soDeIeltsApp), [1, 4, 5, 6, 8]);
  assert.ok([...noi.values()].some((d) => d.kyThi === 'HSKK'));
  for (const id of ['hsk4-de-1', 'hsk4-de-2', 'jlpt-n3-de-1', 'jlpt-n3-de-2']) assert.ok(de.get(id), id);
});

// ─── JPD (thi nói tiếng Nhật FPT có tranh, 01/12/2026) ───

const cauJ = (loi: string, mau: string): CauJpd => ({ loi, hien: loi, vi: 'nghĩa', mau, dapAn: mau });
const NGUON_JPD: NguonNoiJpd = {
  cap: 'JPD113-NOI', so: 3, chuDe: 'Bảng tầng',
  khongTranh: [cauJ('しゅみは 何ですか。', 'わたしの しゅみは おんがくです。')],
  tranh: {
    anh: 'ai-dtn-jpd113-noi-de-3', moTa: 'Mặt cắt một toà nhà 5 tầng, mỗi tầng một cửa hàng nhận ra bằng hình.', the: ['3かい：ほんや', '1かい：ケーキや'],
    gioiThieu: 'では、この えを みて ください。', gioiThieuHien: 'では、この えを みて ください。',
    cau: [cauJ('ほんやは 何階ですか。', 'ほんやは さんがいです。'), cauJ('ケーキやは 何階ですか。', 'ケーキやは いっかいです。'), cauJ('ここは デパートですか。', 'はい、デパートです。')],
  },
};

test('JPD113: kịch bản chào → câu không tranh → giới thiệu tranh → 3 câu tranh (có ảnh + thẻ) → cảm ơn → kết', () => {
  const de = deNoiJpd(NGUON_JPD);
  assert.deepEqual(kiemDeNoi(de), []);
  assert.equal(de.id, 'jpd113-noi-de-3');
  assert.deepEqual([de.nn, de.kyThi, de.cap, de.diemTacPhong], ['ja', 'JPD', 'JPD113-NOI', 5]);
  assert.deepEqual(de.buoc.map((b) => `${b.phan}:${b.kieu}${b.khongCham ? '-' : ''}${b.anh ? '+anh' : ''}`),
    ['p1:hoi-', 'p1:hoi', 'p2:the+anh', 'p2:hoi+anh', 'p2:hoi+anh', 'p2:hoi+anh', 'p2:hoi-', 'p2:ket']);
  assert.deepEqual(de.buoc.map((b) => b.diem ?? 0), [0, 10, 0, 15, 15, 15, 0, 0]);
  assert.deepEqual(de.buoc[3]!.the!.goiY, ['3かい：ほんや', '1かい：ケーキや']);
  assert.equal(tomTatDeNoi(de).soCau, 4);
  const d123 = deNoiJpd({ ...NGUON_JPD, cap: 'JPD123-NOI', khongTranh: [NGUON_JPD.khongTranh[0]!, NGUON_JPD.khongTranh[0]!], tranh: { ...NGUON_JPD.tranh, cau: [NGUON_JPD.tranh.cau[0]!] } });
  assert.deepEqual(kiemDeNoi(d123), []);
  // JPD123 đúng khuôn trường: câu ① có tranh TRƯỚC, rồi hai câu không tranh; tác phong 10.
  assert.deepEqual(d123.buoc.map((b) => `${b.phan}:${b.kieu}${b.anh ? '+anh' : ''}`), ['p1:hoi', 'p1:the+anh', 'p1:hoi+anh', 'p2:hoi', 'p2:hoi', 'p2:hoi', 'p2:ket']);
  assert.equal(d123.diemTacPhong, 10);
  // DEKIRU-NOI: luyện theo bài — khuôn + điểm như JPD113, id/thứ tự theo bài, `bai` vào danh mục.
  const dk = deNoiJpd({ ...NGUON_JPD, cap: 'DEKIRU-NOI', bai: 7, so: 2 });
  assert.deepEqual(kiemDeNoi(dk), []);
  assert.deepEqual([dk.id, dk.bai, dk.thuTu, dk.diemTacPhong], ['dekiru-noi-b7-2', 7, 72, 5]);
  assert.deepEqual(dk.buoc.map((b) => b.diem ?? 0), [0, 10, 0, 15, 15, 15, 0, 0]);
  assert.equal(tomTatDeNoi(dk).bai, 7);
  assert.ok(kiemDeNoi({ ...dk, bai: undefined }).some((l) => l.includes('bai')));
  assert.throws(() => deNoiJpd({ ...NGUON_JPD, cap: 'DEKIRU-NOI' }), /bai/);
});

test('kiemDeNoi JPD bắt: sai nn/cap, câu thiếu mẫu/điểm, slug ảnh hỏng, ảnh thiếu chữ thay thế, đề không ảnh', () => {
  const de = deNoiJpd(NGUON_JPD);
  assert.ok(kiemDeNoi({ ...de, nn: 'en' }).some((l) => l.includes('nn ja')));
  assert.ok(kiemDeNoi({ ...de, cap: 'N5' }).some((l) => l.includes('cap')));
  assert.ok(kiemDeNoi({ ...de, kyThi: 'TOEIC' }).some((l) => l.includes('kyThi')));
  assert.ok(kiemDeNoi({ ...de, buoc: de.buoc.map((b, i) => (i === 3 ? { ...b, mau: '' } : b)) }).some((l) => l.includes('mau')));
  assert.ok(kiemDeNoi({ ...de, buoc: de.buoc.map((b, i) => (i === 1 ? { ...b, diem: 0 } : b)) }).some((l) => l.includes('diem')));
  assert.ok(kiemDeNoi({ ...de, buoc: de.buoc.map((b, i) => (i === 4 ? { ...b, anh: 'https://x/y.png' } : b)) }).some((l) => l.includes('slug')));
  assert.ok(kiemDeNoi({ ...de, buoc: de.buoc.map((b, i) => (i === 4 ? { ...b, moTaAnh: '' } : b)) }).some((l) => l.includes('moTaAnh')));
  assert.ok(kiemDeNoi({ ...de, buoc: de.buoc.map((b) => ({ ...b, anh: undefined })) }).some((l) => l.includes('ít nhất một bước có ảnh')));
  // IELTS không cần trường JPD.
  assert.deepEqual(kiemDeNoi(deNoiIelts(9, 'band 5', NGUON, 'noi-x')), []);
});

test('chấm JPD: đề bài cho máy chấm có tranh + thẻ + chào; điểm kẹp theo câu, câu bỏ = 0, tổng quy thang 100', () => {
  const de = deNoiJpd(NGUON_JPD);
  const banGhi = sachBanGhiNoi(de, [
    { buoc: 0, text: 'こんにちは。クオンです。よろしくおねがいします。', giay: 4 },
    { buoc: 1, text: 'しゅみはおんがくです', giay: 5 },
    { buoc: 3, text: 'さんがいです', giay: 3 },
    { buoc: 4, text: 'いっかいです', giay: 3 },
    { buoc: 6, text: 'ありがとうございました', giay: 2 },
  ]);
  const { system, user, cau } = deBaiChamJpd(de, banGhi);
  assert.match(system, /phiếu chấm/);
  assert.match(user, /\[TRANH\] Mặt cắt/);
  assert.match(user, /3かい：ほんや/);
  assert.match(user, /クオンです/);
  assert.match(user, /ありがとうございました/);
  assert.equal(user.match(/\[TRANH\]/g)!.length, 1, 'tranh in một lần');
  assert.deepEqual(cau, [{ buoc: 1, toiDa: 10, coTraLoi: true }, { buoc: 3, toiDa: 15, coTraLoi: true }, { buoc: 4, toiDa: 15, coTraLoi: true }, { buoc: 5, toiDa: 15, coTraLoi: false }]);
  const k = docChamJpd('```json\n{"cau":[{"buoc":1,"diem":10,"nhanXet":"ok"},{"buoc":3,"diem":99},{"buoc":4,"diem":"12.3"},{"buoc":5,"diem":15}],"tacPhong":{"diem":5},"nhanXet":"x","goiY":["a",""],"loi":[]}\n```', de, cau)!;
  assert.deepEqual(k.tieuChi.map((t) => [t.ma, t.diem, t.toiDa]), [['cau_1', 10, 10], ['cau_2', 15, 15], ['cau_3', 12.5, 15], ['cau_4', 0, 15], ['tac_phong', 5, 5]]);
  assert.equal(k.tong, Math.round((42.5 / 60) * 100));
  assert.equal(k.dat, true);
  assert.deepEqual(k.goiY, ['a']);
  // Câu đã trả lời mà model bỏ sót ⇒ hỏng (không đoán điểm); JSON hỏng ⇒ null.
  assert.equal(docChamJpd('{"cau":[{"buoc":1,"diem":10}],"tacPhong":{"diem":5}}', de, cau), null);
  assert.equal(docChamJpd('xin lỗi', de, cau), null);
});

test('đề JPD trong repo: 29 đề JPD113 (10 gốc + 12 tranh giá/giờ/hồ sơ 02/12 + 7 tranh tầng/chỉ chỗ/gần–xa 08/12) + 22 đề JPD123 (6 + 16 phủ ポイント 08/12) + 30 đề luyện theo bài Dekiru 1–15, mỗi ảnh đã khai prompt ở scripts/hinh/ai/de-thi-noi.json', () => {
  const noi = [...napDeNoi().values()].filter((d) => d.kyThi === 'JPD');
  assert.equal(noi.filter((d) => d.cap === 'JPD113-NOI').length, 29);
  assert.equal(noi.filter((d) => d.cap === 'JPD123-NOI').length, 22);
  // Luyện theo bài: MỖI bài Dekiru 1–15 đúng 2 đề.
  const dk = noi.filter((d) => d.cap === 'DEKIRU-NOI');
  for (let n = 1; n <= 15; n++) assert.deepEqual(dk.filter((d) => d.bai === n).map((d) => d.id).sort(), [`dekiru-noi-b${n}-1`, `dekiru-noi-b${n}-2`], `Bài ${n}`);
  assert.equal(dk.length, 30);
  const prompt = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'scripts/hinh/ai/de-thi-noi.json'), 'utf8')) as Record<string, string>;
  for (const d of noi) {
    assert.deepEqual(kiemDeNoi(d), [], d.id);
    const anh = new Set(d.buoc.map((b) => b.anh).filter(Boolean) as string[]);
    assert.deepEqual([...anh], [`ai-dtn-${d.id}`], d.id);
    for (const a of anh) assert.ok(prompt[a] && /no text/i.test(prompt[a]!), `${a}: thiếu prompt / thiếu "no text"`);
    for (const b of d.buoc) assert.ok(!/[A-Za-zÀ-ỹ]/.test(b.loi), `${d.id}: lời giám khảo chỉ tiếng Nhật: ${b.loi}`);
  }
});

test('PHỦ ポイント: mọi ポイント 1–71 của できる日本語 Bài 1–7 (JPD113 + JPD123) có ít nhất một câu hỏi TRANH (pt) trong đề JPD/DEKIRU-NOI; pt chỉ ở câu tranh', () => {
  const noi = [...napDeNoi().values()].filter((d) => d.kyThi === 'JPD');
  const phu = new Map<number, string[]>();
  for (const d of noi) d.buoc.forEach((b) => { for (const p of b.pt ?? []) phu.set(p, [...(phu.get(p) ?? []), d.id]); });
  const thieu = Array.from({ length: 71 }, (_, i) => i + 1).filter((p) => !phu.get(p)?.length);
  assert.deepEqual(thieu, [], `ポイント chưa có câu hỏi tranh: ${thieu.join(', ')}`);
  // ポイント 9 (ここ/そこ/あそこ · こちら… · 何階) — chủ app yêu cầu: nhiều bảng tầng KHÁC NHAU + tranh hai người chỉ chỗ.
  assert.ok(new Set(phu.get(9)).size >= 6);
  for (const id of ['jpd113-noi-de-23', 'jpd113-noi-de-24', 'jpd113-noi-de-25', 'jpd113-noi-de-26', 'jpd113-noi-de-27', 'jpd113-noi-de-28']) assert.ok(noi.some((d) => d.id === id), id);
  // JPD123 mới: câu ① tranh có pt, đúng khuôn trường.
  for (const d of noi.filter((x) => x.cap === 'JPD123-NOI')) {
    const tranh = d.buoc.filter((b) => b.kieu === 'hoi' && b.anh);
    assert.equal(tranh.length, 1, d.id);
    assert.ok(tranh[0]!.pt?.length, `${d.id}: câu tranh thiếu pt`);
  }
  const de = noi[0]!;
  const i = de.buoc.findIndex((b) => b.kieu === 'hoi' && !b.anh);
  assert.ok(kiemDeNoi({ ...de, buoc: de.buoc.map((b, k) => (k === i ? { ...b, pt: [3] } : b)) }).some((l) => l.includes('pt')));
});
