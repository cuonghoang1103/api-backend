import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { boHinh, cauCua, choDoc, DA_THU, laKyLuc, MA_CAU, NGAY_THU, loiChao, loiChuoi, loiTienDo, type Chuoi } from './chaoCau';
import { CHO_HET, CHO_TAI, docBangMat, noiChao, TEP_CHAO } from './chaoNoi';

const c = (chuoi: number, da: boolean, kyLuc = 9): Chuoi => ({ chuoi, kyLuc, tongNgay: 3, daHocHomNay: da, ngay: [] });
const moiCau = (nn: 'ja' | 'zh') => [...[8, 14, 20].map((g) => loiChao(nn, g)), loiChuoi(nn, c(0, false)), loiChuoi(nn, c(1, false)), loiChuoi(nn, c(12, false)), loiChuoi(nn, c(12, true)), loiChuoi(nn, c(45, false)), loiTienDo(nn, 3), loiTienDo(nn, 0)].map((x) => x.noi);
test('màn chào: chữ Nhật, Trung chỉ xuống dòng ở ranh giới cụm; trợ từ và dấu câu không đứng đầu dòng', () => {
  for (const nn of ['ja', 'zh'] as const) for (const x of moiCau(nn)) { const cum = x.split('|'); assert.ok(cum.length > 2, x); for (const k of cum.slice(1)) assert.doesNotMatch(k, /^(?:[、。！？，了吧]|[はもをがにでへと](?![ぁ-ん]))/, `${k} · ${x}`); assert.ok(cum.every((k) => [...k].length <= 11), x); assert.ok(!choDoc(x).includes('|')); }
  assert.match(choDoc(loiChao('ja', 14).noi), /今日も一緒に/);
});
const TIENG = ['ja', 'en', 'zh'] as const; const G = 'frontend/public/sounds/cuongmini/chao-khoa/';
test('tiếng nào đã bật thì mọi câu có thể hiện đều có tệp; chữ trên bảng đúng y lời đã thu, không tệp thừa, cả ba tiếng dưới 3 MB', () => {
  const thu = JSON.parse(readFileSync('scripts/giong-cuongmini/chao-khoa.json', 'utf8')) as Record<string, Record<string, string>>; let tong = 0;
  for (const nn of TIENG) {
    for (const m of MA_CAU) { assert.equal(thu[nn][m], choDoc(cauCua(nn, m)), `${nn}/${m}: đổi chữ thì phải thu lại`); if (!DA_THU[nn]) continue; const n = statSync(`${G}${nn}/${m}.mp3`).size; assert.ok(n > 3_000 && n < 45_000, `${nn}/${m} ${n}`); tong += n; }
    if (DA_THU[nn]) assert.deepEqual(readdirSync(G + nn).sort(), MA_CAU.map((m) => `${m}.mp3`).sort()); else assert.ok(!existsSync(G + nn), `${nn}: có tệp rồi thì bật DA_THU`); assert.equal(Object.keys(thu[nn]).length, MA_CAU.length);
    for (const gio of [5, 14, 22]) for (const n of [0, 1, 2, 11, 29, 30, 31, 400]) for (const da of [true, false]) for (const kl of [n, 999]) for (const x of [loiChao(nn, gio), loiChuoi(nn, c(n, da, kl)), loiTienDo(nn, 0), loiTienDo(nn, 7)]) { assert.ok(x.tep.length && x.tep.every((m) => MA_CAU.includes(m)), `${nn} ${n} ${x.tep}`); assert.equal(choDoc(x.noi).replace(/ /g, ''), x.tep.map((m) => choDoc(cauCua(nn, m))).join('').replace(/ /g, '')); }
  }
  assert.ok(tong < 3_000_000, `${tong}`); assert.equal(NGAY_THU, 30);
});
test('nói đúng tình huống: chưa học thì rủ học thêm, đã học thì thôi, kỷ lục nói sau cùng; tiến độ không đọc số', () => {
  assert.deepEqual(loiChuoi('ja', c(5, false)).tep, ['ngay-5', 'them-6']); assert.deepEqual(loiChuoi('ja', c(5, true)).tep, ['ngay-5']); assert.deepEqual(loiChuoi('zh', c(30, false, 30)).tep, ['ngay-30', 'them-31', 'ky-luc']); assert.deepEqual(loiChuoi('en', c(31, false, 99)).tep, ['ngay-nhieu', 'them-nhieu']); assert.deepEqual(loiChuoi('en', c(0, false)).tep, ['moi']); assert.ok(!laKyLuc(c(1, true, 1)));
  for (const nn of TIENG) for (const x of [0, 9]) assert.doesNotMatch(loiTienDo(nn, x).noi, /\d/); assert.match(cauCua('en', 'ngay-8'), /an 8-day/); assert.match(cauCua('en', 'ngay-10'), /a 10-day/);
});

/** Đồng hồ giả và máy phát giả: `kich` là chuyện xảy ra với từng tệp. */
function chay(kich: (id: string, lan: number) => 'noi' | 'hong' | 'treo' | 'ket' | 'chan') {
  let nay = 0; let stt = 0; const viec = new Map<number, { luc: number; f: () => void }>(); const phat: string[] = []; const buoc: Array<[number, number]> = []; let xong = -1; let dung = 0; const hen = (f: () => void, ms: number) => { viec.set(++stt, { luc: nay + ms, f }); return stt; };
  const cau = [loiChao('ja', 9), loiChuoi('ja', c(3, false, 3)), loiTienDo('ja', 4)];
  const m = noiChao(cau, 'ja', { phat: (id, noi) => { const k = kich(id, phat.length); if (k === 'chan') return false; phat.push(id); if (k === 'hong') hen(() => noi(false), 30); if (k === 'noi' || k === 'ket') { hen(() => noi(true), 100); if (k === 'noi') hen(() => noi(false), 2100); } return true; }, dung: () => { dung += 1; }, hen, huy: (h) => { viec.delete(h as number); }, nay: () => nay }, { buoc: (i) => buoc.push([i, nay]), xong: () => { xong = nay; } });
  const toi = (het: number) => { for (;;) { const ke = [...viec].sort((a, b) => a[1].luc - b[1].luc)[0]; if (!ke || ke[1].luc > het) break; viec.delete(ke[0]); nay = ke[1].luc; ke[1].f(); } nay = het; };
  return { m, toi, cau, phat, buoc, xong: () => xong, dung: () => dung };
}
test('bảng chào nói lần lượt từng câu, câu ghép đủ các phần, xong mới báo xong', () => {
  const r = chay(() => 'noi'); r.toi(60_000); assert.deepEqual(r.phat, ['chao-0', 'ngay-3', 'them-4', 'ky-luc', 'tien-do'].map((x) => TEP_CHAO('ja', x))); assert.deepEqual(r.buoc.map((x) => x[0]), [0, 1, 2]); assert.ok(r.xong() > 0);
});
test('loa tắt, tệp hỏng, mạng treo, thẻ audio kẹt: chữ vẫn chạy đủ lâu để đọc và bảng vẫn báo xong', () => {
  for (const k of ['chan', 'hong', 'treo', 'ket'] as const) { const r = chay(() => k); r.toi(120_000); assert.deepEqual(r.buoc.map((x) => x[0]), [0, 1, 2], k); assert.ok(r.xong() > 0 && r.xong() < 5 * (CHO_HET + CHO_TAI), `${k} ${r.xong()}`); if (k !== 'ket') r.buoc.slice(1).forEach(([, t], i) => assert.ok(t - r.buoc[i][1] >= docBangMat('ja', r.cau[i].noi) - 1, `${k} ${i}`)); }
});
test('chưa chạm trang: chữ hiện trước, chạm thì nói câu đang hiện; đã nói rồi thì chạm không nói lại; đóng bảng thì im hẳn', () => {
  let cham = false; const r = chay(() => (cham ? 'noi' : 'chan')); r.toi(1000); assert.equal(r.phat.length, 0); cham = true; r.m.cham(); assert.deepEqual(r.phat, [TEP_CHAO('ja', 'chao-0')]); r.toi(1500); r.m.cham(); assert.equal(r.phat.length, 1); r.m.thoi(); const n = r.phat.length; r.toi(90_000); assert.equal(r.phat.length, n); assert.equal(r.xong(), -1); assert.ok(r.dung() > 0);
});
test('màn chào dùng thẻ audio của CuongMini, không mượn giọng khoá học; ghi nguồn giọng; phụ đề đổi theo số ngày', () => {
  const s = readFileSync('frontend/src/components/sach-hoc/ChaoBuoiSang.tsx', 'utf8'); assert.match(s, /linh-vat-sanh\/tiengCuongMini'/); assert.doesNotMatch(s, /\bplay\(|voice/); assert.match(s, /DA_THU\[nn\] && phat\(/); assert.match(s, /<NguonGiong chi=\{nn\}/); assert.match(readFileSync('frontend/src/components/sach-hoc/chu/chung.ts', 'utf8'), /n > 30 \? `Bạn đã học hơn 30 ngày/);
});
test('tên bài bỏ hình biểu tượng ở đầu', () => { assert.equal(boHinh('🖼️ Từ vựng bằng hình'), 'Từ vựng bằng hình'); assert.equal(boHinh('Bài 1 はじめまして'), 'Bài 1 はじめまして'); });
test('nhân vật lớn là CuongMini, không còn kéo theo three.js', () => {
  const g = 'frontend/src/components/'; assert.ok(!existsSync(g + 'sach-hoc/goi/sanKhau3D.ts') && !existsSync(g + 'academy/RobotAI.tsx')); const s = readFileSync(g + 'sach-hoc/goi/NhanVat3D.tsx', 'utf8'); assert.match(s, /CuongMiniRobot/); assert.doesNotMatch(s, /from 'three|import\('three/);
  for (const f of ['ChaoBuoiSang', 'GoiGiaSu']) assert.match(readFileSync(`${g}sach-hoc/${f}.tsx`, 'utf8'), /useManDay\(\)/, f);
});
