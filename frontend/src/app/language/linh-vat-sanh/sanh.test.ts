import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { CAU_NOI, chonCau, nhomTheoTinhHinh, type NhomCau } from './cauNoi';
import { CUA, mocVaoCua, nenDien } from '../pho/vaoCua';

test('câu CuongMini nói: ngắn, đủ hai thứ tiếng, không có số phải đọc', () => {
  assert.equal(new Set(CAU_NOI.map((c) => c.id)).size, CAU_NOI.length);
  for (const c of CAU_NOI) { assert.ok(c.en.split(/\s+/).length <= 13, c.en); assert.doesNotMatch(c.en, /\d/, c.en); assert.doesNotMatch(c.en, /[À-ỹ]/, c.en); assert.ok(c.vi.length > 4 && !/gấu|bear/i.test(c.vi + c.en), c.id); }
  for (const n of ['moi', 'quayLai', 'nho', 'nhoLam', 'on', 'chuoi', 'tiep', 'en', 'ja', 'zh', 'vao', 'bam'] as NhomCau[]) assert.ok(CAU_NOI.filter((c) => c.nhom === n).length >= 2, n);
});
test('chọn câu theo tình hình, không lặp câu vừa nói', () => {
  const g = { vangNgay: null, due: 0, dangHoc: false };
  assert.equal(nhomTheoTinhHinh(g), 'moi'); assert.equal(nhomTheoTinhHinh({ ...g, vangNgay: 9, due: 5 }), 'nhoLam'); assert.equal(nhomTheoTinhHinh({ ...g, vangNgay: 1, due: 5 }), 'on'); assert.equal(nhomTheoTinhHinh({ ...g, vangNgay: 1, dangHoc: true }), 'quayLai'); assert.equal(nhomTheoTinhHinh({ ...g, vangNgay: 0, dangHoc: true }), 'tiep');
  for (const r of [0, 0.5, 0.999]) assert.notEqual(chonCau('en', 'en-2', r).id, 'en-2');
});
test('cảnh vào cửa: không quá 1,2 giây, chuyển trang trước một giây', () => {
  for (const d of [0, 120, 400, 2000]) { const m = mocVaoCua(d); assert.ok(m.het <= 1200, `${m.het}`); assert.ok(m.chuyen < 1000); assert.ok(m.vay + m.buoc <= m.het); assert.ok(m.tien[0] + m.tien[1] <= m.het); }
  for (const { o, chan } of Object.values(CUA)) { assert.ok(chan[0] > o[0] && chan[0] < o[2]); assert.ok(chan[1] >= o[3] - 0.1); }
});
test('chỉ diễn khi bấm thường; tab mới, bàn phím, giảm chuyển động thì để trình duyệt đi thẳng', () => {
  const e = { defaultPrevented: false, button: 0, detail: 1, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false };
  assert.equal(nenDien(e, false), true); for (const x of [{ metaKey: true }, { ctrlKey: true }, { shiftKey: true }, { button: 1 }, { detail: 0 }]) assert.equal(nenDien({ ...e, ...x }, false), false); assert.equal(nenDien(e, true), false);
});
test('tiếng thu sẵn: câu nào cũng có tệp, nhẹ', () => {
  const d = 'frontend/public/language/cuongmini/'; if (!existsSync(d)) return; const co = new Set(readdirSync(d)); let tong = 0;
  for (const id of [...CAU_NOI.map((c) => c.id), 'cua-en', 'cua-ja', 'cua-zh']) { assert.ok(co.has(`${id}.mp3`), `thiếu ${id}.mp3`); tong += statSync(`${d}${id}.mp3`).size; } assert.ok(tong < 1_500_000, `${tong}`);
});
test('toạ độ cửa khớp kịch bản xuất ảnh', () => {
  const x = readFileSync('scripts/hinh/pho-ngoai-ngu/xuat-anh.mjs', 'utf8'); for (const [ma, t] of [['en', 'anh'], ['zh', 'trung']] as const) assert.ok(x.includes(`${t}: [${CUA[ma].o.join(', ')}]`), t);
});
