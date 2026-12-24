import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { CAU_NHAT_TRUNG } from './cauNhatTrung';
import { CAU_NOI, chonCau, chonCauRanh, chuTron, CO_TIENG, NHO_SANH, NHOM_RANH, nhomTheoTinhHinh, tachDoc, tiengLuot, type NhomCau, type TiengNoi } from './cauNoi';
import { CUA, mocVaoCua, nenDien } from '../pho/vaoCua';

test('câu CuongMini nói: ngắn, đủ hai thứ tiếng, không có số phải đọc', () => {
  assert.equal(new Set(CAU_NOI.map((c) => c.id)).size, CAU_NOI.length);
  for (const c of CAU_NOI) { assert.ok(c.en.split(/\s+/).length <= 13, c.en); assert.doesNotMatch(c.en + chuTron(c.chu), /\d/, c.en); assert.doesNotMatch(c.en, c.tieng === 'en' ? /[À-ỹ]/ : /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệọỏốồổỗộớờởỡợụủứừửữựỳỷỹỵ]/i, c.en); assert.ok(c.vi.length > 4 && !/gấu|bear/i.test(c.vi + c.en), c.id); }
  for (const n of ['moi', 'quayLai', 'nho', 'nhoLam', 'on', 'chuoi', 'tiep', 'en', 'ja', 'zh', 'vao', 'vaoJa', 'vaoZh', 'chaoJa', 'chaoZh', 'bam', 'ranh', 'ranhJa', 'ranhZh'] as NhomCau[]) assert.ok(CAU_NOI.filter((c) => c.nhom === n).length >= 2, n);
  for (const t of ['en', 'ja', 'zh'] as TiengNoi[]) assert.equal(CAU_NOI.filter((c) => c.tieng === t).length, t === 'en' ? 65 : 45); assert.equal(chonCau('chaoEn', undefined, 0).tieng, 'en');
  assert.ok(CAU_NOI.every((c) => c.tieng === (/^(ja|vaoJa|chaoJa|ranhJa)$/.test(c.nhom) ? 'ja' : /^(zh|vaoZh|chaoZh|ranhZh)$/.test(c.nhom) ? 'zh' : 'en')));
});
test('tiếng Nhật: chữ Hán nào cũng có cách đọc; tiếng Trung: mỗi chữ một âm pinyin', () => {
  assert.deepEqual(tachDoc('{日本語|にほんご}は'), [['日本語', 'にほんご'], ['は']]);
  for (const c of CAU_NHAT_TRUNG) {
    if (c.tieng === 'ja') { for (const [x, doc] of tachDoc(c.chu)) { if (/\p{Script=Han}/u.test(x)) assert.match(doc ?? '', /^[\p{Script=Hiragana}ー]+$/u, c.chu); } assert.match(c.latin ?? '', /^[A-Za-zāīūēō ,.!?]+$/, c.latin); continue; }
    const chu = [...c.chu].filter((x) => /\p{Script=Han}/u.test(x)).length - (c.latin?.includes('diǎnr') ? 1 : 0); const am = (c.latin ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[aeiou]+/gi)?.length; // mỗi âm tiết một cụm nguyên âm
    assert.equal(am, chu, `${c.chu} ${c.latin}`);
  }
});
test('bảng đưa đi thu khớp chữ trên màn hình', () => {
  const cau = JSON.parse(readFileSync('scripts/cuongmini/cau.json', 'utf8')) as { id: string; doc: string }[]; assert.equal(cau.length, CAU_NHAT_TRUNG.length);
  for (const c of CAU_NHAT_TRUNG) { const kana = (x: string) => x.replace('入', 'はい').replace(/\s+/g, ''); assert.equal(kana(cau.find((x) => x.id === c.id)?.doc ?? ''), kana(chuTron(c.chu)), c.id); }
});
test('chọn câu theo tình hình, không lặp câu vừa nói', () => {
  const g = { vangNgay: null, due: 0, dangHoc: false };
  assert.equal(nhomTheoTinhHinh(g), 'moi'); assert.equal(nhomTheoTinhHinh({ ...g, vangNgay: 9, due: 5 }), 'nhoLam'); assert.equal(nhomTheoTinhHinh({ ...g, vangNgay: 1, due: 5 }), 'on'); assert.equal(nhomTheoTinhHinh({ ...g, vangNgay: 1, dangHoc: true }), 'quayLai'); assert.equal(nhomTheoTinhHinh({ ...g, vangNgay: 0, dangHoc: true }), 'tiep');
  for (const r of [0, 0.5, 0.999]) assert.notEqual(chonCau('en', 'en-2', r).id, 'en-2');
});
test('nói lúc rảnh: 24 câu gần nhất không lặp, đứng ở tiệm nào nói tiếng đó, tiếng chưa thu thì không tới lượt', () => {
  for (const t of ['en', 'ja', 'zh'] as TiengNoi[]) { let gan: string[] = []; const ds = CAU_NOI.filter((c) => NHOM_RANH[t].includes(c.nhom)); assert.ok(ds.length > NHO_SANH, t); for (let i = 0; i < 90; i++) { const c = chonCauRanh(t, gan, (i * 0.37) % 1); assert.equal(c.tieng, t); assert.ok(!gan.includes(c.id)); gan = [...gan, c.id].slice(-NHO_SANH); } }
  const het = CAU_NOI.filter((c) => NHOM_RANH.ja.includes(c.nhom)).map((c) => c.id); assert.equal(chonCauRanh('ja', het).id, het[0]);
  const co = { en: true, ja: true, zh: false }; assert.deepEqual([0, 1, 2, 3, 4].map((i) => tiengLuot(i, null, co)), ['en', 'ja', 'en', 'ja', 'en']); assert.equal(tiengLuot(3, null, { ...co, zh: true }), 'zh'); assert.equal(tiengLuot(1, 'zh', co), 'zh');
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
  const d = 'frontend/public/sounds/cuongmini/'; assert.ok(existsSync(d)); const co = new Set(readdirSync(d)); let tong = 0;
  for (const id of [...CAU_NOI.filter((c) => CO_TIENG[c.tieng]).map((c) => c.id), 'cua-en', 'cua-ja', 'cua-zh']) { assert.ok(co.has(`${id}.mp3`), `thiếu ${id}.mp3`); tong += statSync(`${d}${id}.mp3`).size; } assert.ok(tong < 3_200_000, `${tong}`);
});
test('phát giọng Nhật ở đâu thì ở đó có dòng ghi nguồn VOICEVOX', () => {
  const D = 'frontend/src/app/language/'; assert.match(readFileSync(D + 'linh-vat-sanh/NguonGiong.tsx', 'utf8'), /VOICEVOX:春歌ナナ/); if (CO_TIENG.ja) for (const f of ['pho/ConPho.tsx', 'CoDienNgoaiNgu.tsx', '[code]/dekiru/layout.tsx']) assert.match(readFileSync(D + f, 'utf8'), /<NguonGiong/, f); assert.match(readFileSync(D + 'linh-vat-sanh/NguonGiong.tsx', 'utf8'), /Kokoro-82M/); // giọng Trung
});
test('toạ độ cửa khớp kịch bản xuất ảnh', () => {
  const x = readFileSync('scripts/hinh/pho-ngoai-ngu/xuat-anh.mjs', 'utf8'); for (const [ma, t] of [['en', 'anh'], ['zh', 'trung']] as const) assert.ok(x.includes(`${t}: [${CUA[ma].o.join(', ')}]`), t);
});
