/**
 * Trang thi thử: chấm trên máy khớp máy chủ, đồng hồ, lượt nghe, nháp, cắt chữ đề, gợi ý học tiếp, chữ hai thứ tiếng.
 * Chạy từ gốc kho, KHÔNG kèm --test (dấu [code] bị đọc thành mẫu tìm tệp nên ra 0 ca): npx tsx 'frontend/src/app/language/[code]/de-thi/deThi.test.ts'
 */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import test from 'node:test';
import { chamDe, chuanHoa, dungCau, duoiDiemLiet, tatCaCau } from './cham';
import { CHU_THI } from './chu';
import { catDoan, chuLuaChon, mauNoi, tachDe, tachLuaChon, tenTrongDe } from './chuDe';
import { hocTiep, phanYeu } from './hocTiep';
import type { DeNoi, DeThi, DiemPhan, TraLoi } from './kieu';
import * as P from './phien';

const DE = path.resolve('content/ctlanguage/de-thi');
const kho: DeThi[] = readdirSync(DE).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(path.join(DE, f), 'utf8')) as DeThi);
const cuaTrang = kho.filter((d) => d.kyThi !== 'IELTS');
const de = (id: string) => kho.find((d) => d.id === id)!;
const mayChu = (tep: string) => import(pathToFileURL(path.resolve(`src/services/ctlanguage/${tep}`)).href);

/** Ngẫu nhiên có hạt giống để lần nào cũng như nhau. */
const nguNhien = (hat: number) => () => { hat = (hat * 1103515245 + 12345) & 0x7fffffff; return hat / 0x7fffffff; };
function lamBua(d: DeThi, tiLe: number, hat: number): TraLoi {
  const r = nguNhien(hat), ra: TraLoi = {};
  for (const { cau: c } of tatCaCau(d)) {
    const x = r();
    if (x > 0.93) continue;
    if (c.kieu === 'chon') ra[c.id] = x < tiLe ? Number(c.dapAn) : Math.floor(r() * (c.luaChon?.length ?? 1));
    else if (Array.isArray(c.dapAn)) ra[c.id] = x < tiLe ? c.dapAn[0] : 'x';
  }
  return ra;
}

test('chấm trên máy cho đúng kết quả máy chủ chấm, trên mọi đề thật', async () => {
  const mc = await mayChu('thiThuan.ts') as { chamDe: (d: unknown, t: TraLoi) => Record<string, unknown> };
  assert.ok(cuaTrang.length >= 19);
  for (const d of cuaTrang.filter((x) => x.kyThi !== 'HSKK')) for (const [i, tl] of [0, 0.35, 0.7, 1].entries()) {
    const t = lamBua(d, tl, 7 + i), a = chamDe(d, t), b = mc.chamDe(d, t) as unknown as typeof a;
    for (const k of ['diem', 'diemToiDa', 'dung', 'tong', 'dat', 'sai', 'tuCanOn'] as const) assert.deepEqual(a[k], b[k], `${d.id} ${tl} ${k}`);
    assert.deepEqual(a.phan.map((p) => [p.id, p.dung, p.tong, p.diem, p.diemToiDa]), b.phan.map((p) => [p.id, p.dung, p.tong, p.diem, p.diemToiDa]), d.id);
    assert.deepEqual(a.xepLop ?? null, b.xepLop ?? null, d.id);
  }
});

test('một câu: ghép và gõ bỏ qua dấu câu, khoảng trắng; bỏ trống không bao giờ đúng', () => {
  const gh = { id: '1', kieu: 'sapXep' as const, dapAn: ['我把作业写完了。'], manh: ['把', '我'], giaiThich: '' };
  assert.ok(dungCau(gh, '我把作业写完了')); assert.ok(dungCau(gh, ' 我 把作业写完了！')); assert.ok(!dungCau(gh, '我作业把写完了')); assert.ok(!dungCau(gh, '')); assert.ok(!dungCau(gh, undefined));
  assert.ok(!dungCau({ ...gh, dapAn: ['。'] }, '，'), 'chỉ có dấu câu thì không tính');
  const c = { id: '1', kieu: 'chon' as const, luaChon: ['a', 'b'], dapAn: 0, giaiThich: '' };
  assert.ok(dungCau(c, 0)); assert.ok(!dungCau(c, '0')); assert.ok(!dungCau(c, undefined));
  assert.equal(chuanHoa('ＡＢ「c」'), 'abc');
});

test('điểm tối thiểu từng phần của JLPT', () => {
  const p = (kyNang: DiemPhan['kyNang'], diem: number) => ({ kyNang, diem });
  assert.deepEqual(duoiDiemLiet({ kyThi: 'JLPT', cap: 'N5' }, [p('tu-vung', 20), p('ngu-phap', 18), p('nghe', 19)]), []);
  assert.deepEqual(duoiDiemLiet({ kyThi: 'JLPT', cap: 'N5' }, [p('tu-vung', 60), p('ngu-phap', 50), p('nghe', 18)]), ['nghe']);
  assert.deepEqual(duoiDiemLiet({ kyThi: 'JLPT', cap: 'N4' }, [p('tu-vung', 20), p('ngu-phap', 17), p('nghe', 60)]), ['chu']);
  assert.deepEqual(duoiDiemLiet({ kyThi: 'HSK', cap: 'HSK1' }, [p('nghe', 0)]), []);
});

test('đồng hồ: đếm theo giờ thật, máy ngủ thì không trừ, hết giờ là 0', () => {
  assert.equal(P.congGio(1000, 1000), 2000);
  assert.equal(P.congGio(1000, 60_000), 61_000, 'thẻ chạy nền bị trình duyệt gọi thưa vẫn đếm đủ');
  assert.equal(P.congGio(1000, 3 * 3_600_000), 1000); assert.equal(P.congGio(1000, -500), 1000, 'đồng hồ máy chỉnh lùi');
  assert.equal(P.conLai(1, 59_000), 1000); assert.equal(P.conLai(1, 90_000), 0);
  assert.equal(P.hienGio(20 * 60_000), '20:00'); assert.equal(P.hienGio(3_661_000), '1:01:01'); assert.equal(P.hienGio(400), '00:01'); assert.equal(P.hienGio(-1), '00:00');
});

test('khối giờ: mỗi phần một khối, xếp lớp cả bài một khối, không rơi câu nào', () => {
  for (const d of cuaTrang) {
    const k = P.chiaKhoi(d);
    assert.equal(k.length, d.kyThi === 'XEP-LOP' ? 1 : d.phan.length);
    assert.deepEqual(k.flatMap((x) => x.cau.map((c) => c.cau.id)), tatCaCau(d).map((c) => c.cau.id), d.id);
    assert.equal(k.reduce((a, x) => a + x.phut, 0), d.phan.reduce((a, p) => a + p.phut, 0));
    assert.equal(new Set(tatCaCau(d).map((c) => c.cau.id)).size, tatCaCau(d).length, `${d.id} trùng số câu`);
  }
});

test('nghe: thi mở một lần, bị ngắt được mở lại đúng một lần; luyện thoải mái', () => {
  assert.ok(P.duocNghe('thi')); assert.ok(!P.duocNghe('thi', { lan: 1, xong: true })); assert.ok(P.duocNghe('thi', { lan: 1, xong: false })); assert.ok(!P.duocNghe('thi', { lan: 2, xong: false }));
  assert.ok(P.duocNghe('luyen', { lan: 9, xong: true }));
  const n5 = tatCaCau(de('jlpt-n5-de-1')).filter((c) => P.khoaNghe(c)), h1 = tatCaCau(de('hsk1-de-1')).filter((c) => P.khoaNghe(c));
  assert.ok(n5.length && n5.every((c) => P.soLuotDoc(c) === 1)); assert.ok(h1.length && h1.every((c) => P.soLuotDoc(c) === 2));
  for (const d of cuaTrang) for (const c of tatCaCau(d)) if (!c.cau.nghe && c.nhom.nghe) assert.equal(P.khoaNghe(c), `nhom:${c.nhom.cau[0].id}`);
});

const khoGia = () => { const m = new Map<string, string>(); return { m, getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, removeItem: (k: string) => { m.delete(k); } }; };

test('nháp: xem, nghe, đánh dấu rồi thoát thì không để lại gì; có câu trả lời thì lưu và làm tiếp đúng chỗ', () => {
  const k = khoGia(), p = P.phienMoi('d1', 'thi');
  P.ghiNhap(k, '5', { ...p, danhDau: ['1'], nghe: { 1: { lan: 1, xong: true } }, daDung: { a: 9000 } }, 1000);
  assert.equal(k.m.size, 0);
  const lam = { ...p, traLoi: { 1: 0 }, khoi: 1, cau: 3, daDung: { a: 9000 }, luotId: 77 };
  P.ghiNhap(k, '5', lam, 1000);
  assert.deepEqual(P.docNhap(k, '5', 'd1', 2000), { ...lam, luc: 1000 });
  assert.equal(P.docNhap(k, '6', 'd1', 2000), null, 'người khác dùng chung máy không thấy');
  assert.equal(P.docNhap(k, P.NGUOI_KHACH, 'd1', 2000), null);
  P.ghiNhap(k, '5', { ...lam, traLoi: {} }, 3000);
  assert.equal(k.m.size, 0, 'bỏ hết câu trả lời thì nháp cũng mất');
  P.ghiNhap(k, '5', lam, 1000);
  assert.equal(P.docNhap(k, '5', 'd1', 1000 + 15 * 86_400_000), null); assert.equal(k.m.size, 0, 'quá hạn thì dọn');
  k.setItem('de-thi:lam:5:d1', '{hỏng'); assert.equal(P.docNhap(k, '5', 'd1'), null);
});

test('nháp: khách đăng nhập rồi vẫn làm tiếp được; bỏ bài là xoá cả hai; đang chờ gửi thì nhớ', () => {
  const k = khoGia(), p = { ...P.phienMoi('d1', 'thi'), traLoi: { 1: 2 } };
  P.ghiNhap(k, P.NGUOI_KHACH, p, 1000);
  assert.deepEqual(P.docNhap(k, '5', 'd1', 2000)?.traLoi, { 1: 2 });
  P.xoaNhap(k, '5', 'd1'); assert.equal(k.m.size, 0);
  P.ghiNhap(k, '5', { ...p, choGui: true }, 1000); assert.equal(P.docNhap(k, '5', 'd1', 2000)?.choGui, true);
});

test('làm tiếp khi đề đã sửa: vị trí luôn trỏ vào câu có thật', () => {
  const kh = P.chiaKhoi(de('jlpt-n5-de-1')), p = P.phienMoi('jlpt-n5-de-1', 'thi');
  const x = P.chinhViTri({ ...p, khoi: 9, cau: 999 }, kh);
  assert.equal(x.khoi, kh.length - 1); assert.equal(x.cau, kh[x.khoi].cau.length - 1);
  assert.deepEqual([P.chinhViTri({ ...p, khoi: -1, cau: NaN }, kh).khoi, P.chinhViTri({ ...p, cau: NaN }, kh).cau], [0, 0]);
});

test('xếp mảnh: đủ mảnh mới thành câu trả lời, gỡ một mảnh là chưa trả lời; dựng lại được thứ tự', () => {
  let p = P.phienMoi('d', 'thi');
  p = P.xepManh(p, '1', ['b', 'a'], [1]); assert.equal(p.traLoi['1'], undefined); assert.ok(!P.baiTrong(p));
  p = P.xepManh(p, '1', ['b', 'a'], [1, 0]); assert.equal(p.traLoi['1'], 'ab');
  p = P.xepManh(p, '1', ['b', 'a'], []); assert.equal(p.traLoi['1'], undefined); assert.ok(P.baiTrong(p));
  assert.deepEqual(P.thuTuManh(['我', '我们', '去'], '我们去我'), [1, 2, 0]); assert.equal(P.thuTuManh(['a'], 'b'), undefined);
  for (const d of cuaTrang) for (const { cau: c } of tatCaCau(d)) if (c.kieu === 'sapXep') {
    const goc = (c.dapAn as string[]).some((x) => { const m = c.manh!.map(chuanHoa); return P.thuTuManh(m, chuanHoa(x)); });
    assert.ok(goc, `${d.id} câu ${c.id}: các mảnh không ghép ra đáp án`);
  }
});

test('nháp thi nói: chỉ lưu chữ, chưa nói câu nào thì không lưu', () => {
  const k = khoGia();
  P.ghiNhapNoi(k, '5', { deId: 'n', buoc: 4, banGhi: [{ buoc: 2, text: ' ', giay: 3 }], luc: 0 }, 1); assert.equal(k.m.size, 0);
  P.ghiNhapNoi(k, '5', { deId: 'n', buoc: 4, banGhi: [{ buoc: 2, text: '你好', giay: 3 }], luc: 0 }, 1);
  assert.equal(P.docNhapNoi(k, '5', 'n', 2)?.buoc, 4); P.xoaNhapNoi(k, '5', 'n'); assert.equal(k.m.size, 0);
});

test('chữ trong đề: phiên âm ra dòng riêng, chữ Hán không mất chữ nào', () => {
  assert.deepEqual(tachDe('她很喜欢小狗。 Tā hěn xǐhuan xiǎo gǒu.'), [{ chu: '她很喜欢小狗。', doc: 'Tā hěn xǐhuan xiǎo gǒu.' }]);
  assert.deepEqual(tachDe('我想 ___ 一点儿水。 Wǒ xiǎng ___ yìdiǎnr shuǐ.'), [{ chu: '我想 ___ 一点儿水。', doc: 'Wǒ xiǎng ___ yìdiǎnr shuǐ.' }]);
  assert.deepEqual(tachDe('我想喝___。\n(Wǒ xiǎng hē ___.)'), [{ chu: '我想喝___。', doc: 'Wǒ xiǎng hē ___.' }]);
  assert.deepEqual(tachDe('Hình: một chiếc ghế · Từ: 椅子 yǐzi'), [{ chu: 'một chiếc ghế', loai: 'hinh' }, { chu: '椅子', doc: 'yǐzi', loai: 'tu' }]);
  assert.deepEqual(tachLuaChon('水 (shuǐ)'), { chu: '水', doc: 'shuǐ' }); assert.deepEqual(tachLuaChon('Hình: hai người đang ăn cơm.'), { chu: 'hai người đang ăn cơm.', loai: 'hinh' });
  assert.deepEqual(tachLuaChon('1,800円'), { chu: '1,800円' });
  assert.deepEqual(catDoan('この【料理】は(　　)です。'), [{ chu: 'この' }, { chu: '料理', loai: 'hoi' }, { chu: 'は' }, { chu: '', loai: 'trong' }, { chu: 'です。' }]);
  assert.deepEqual(catDoan('安く [1] から')[1], { chu: '1', loai: 'o' });
  const han = (s: string) => (s.match(/[\u3040-\u30ff\u3400-\u9fff]/g) ?? []).join('');
  for (const d of cuaTrang) for (const { cau: c } of tatCaCau(d)) {
    const dong = tachDe(c.de ?? '');
    assert.equal(han(dong.map((x) => x.chu).join('')), han(c.de ?? ''), `${d.id} ${c.id}`);
    if (d.cap === 'HSK1' && han(c.de ?? '')) assert.ok(dong.some((x) => x.doc), `${d.id} ${c.id} mất pinyin`);
    for (const x of dong) if (x.doc) assert.doesNotMatch(x.doc, /[ăâđêôơưạảãẹẻẽ]/i);
    for (const l of c.luaChon ?? []) assert.equal(han(tachLuaChon(l).chu), han(l));
  }
});

test('thi nói: câu mẫu lấy đúng câu của đề gốc', async () => {
  const mc = await mayChu('thiNoiThuan.ts') as { deNoiHskk: (d: unknown) => DeNoi | null };
  for (const d of cuaTrang.filter((x) => x.kyThi === 'HSKK')) {
    const n = mc.deNoiHskk(d)!;
    assert.ok(/^hskk-/.test(n.id) && n.id === `${d.id}-giam-khao`, 'trang nhận đề nói theo tên này');
    const m = mauNoi(n, d), cham = n.buoc.map((b, i) => ({ b, i })).filter((x) => x.b.giayNoi > 0 && !x.b.khongCham);
    assert.equal(cham.length, 27); assert.ok(cham.every((x) => m[x.i]));
    const hoi = cham.find((x) => x.b.hoi === '你会游泳吗？')!; assert.equal(m[hoi.i], '我会游泳。');
  }
});

test('học tiếp: tối đa ba lối, mọi địa chỉ là trang có thật', () => {
  const phan = (['nghe', 'doc', 'viet', 'noi', 'tu-vung', 'ngu-phap'] as const).map((k): DiemPhan => ({ id: k, ten: k, kyNang: k, dung: 1, tong: 10, diem: 1, diemToiDa: 10 }));
  const caps: ['ja' | 'zh' | 'en', string, boolean][] = cuaTrang.flatMap((d) => (d.xepLop ? [...d.xepLop.muc, d.xepLop.vuot].map((m) => [d.nn, m.cap, true] as ['ja', string, boolean]) : [[d.nn, d.cap, false] as ['ja', string, boolean]]));
  for (const [nn, cap, xepLop] of caps) for (const p of [[], ...phan.map((x) => [x])]) {
    const ds = hocTiep({ nn, cap, phan: p, xepLop });
    assert.ok(ds.length >= 1 && ds.length <= 3, `${nn} ${cap}`);
    for (const b of ds) {
      const g = b.href.split('?')[0], t = g.split('/').slice(3).join('/');
      assert.ok(g.startsWith(`/language/${nn}/`)); assert.ok(existsSync(`frontend/src/app/language/[code]/${t}/page.tsx`), b.href);
      assert.ok(b.ten.vi && b.mo.en);
    }
  }
  assert.deepEqual(phanYeu([{ ...phan[0], dung: 5 }, { ...phan[1], dung: 2 }, { ...phan[2], dung: 8 }]).map((p) => p.id), ['doc', 'nghe']);
});

test('chữ giao diện: bản Anh đủ khoá, không lọt chữ Việt; tên trong đề dịch hết', () => {
  const VIET = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i;
  const di = (a: unknown, b: unknown, k: string) => {
    assert.equal(typeof b, typeof a, k);
    if (typeof a === 'string') { assert.doesNotMatch(b as string, VIET, k); assert.doesNotMatch(`${a}${b as string}`, /—|\uFFFD/, `${k}: bỏ gạch dài`); }
    else if (typeof a === 'function') { const t = String((b as (...x: unknown[]) => string)(3, 7, true)); assert.ok(t); assert.doesNotMatch(t, VIET, k); }
    else { assert.deepEqual(Object.keys(b as object).sort(), Object.keys(a as object).sort(), k); for (const x of Object.keys(a as object)) di((a as Record<string, unknown>)[x], (b as Record<string, unknown>)[x], `${k}.${x}`); }
  };
  di(CHU_THI.vi, CHU_THI.en, '');
  for (const d of cuaTrang) for (const t of [d.ten, ...d.phan.map((p) => p.ten)]) assert.doesNotMatch(tenTrongDe(t, 'en'), VIET, t);
  assert.equal(chuLuaChon('Đúng', 'en'), 'True'); assert.equal(tenTrongDe('HSK 1 · Đề 1', 'en'), 'HSK 1 · Test 1');
});
