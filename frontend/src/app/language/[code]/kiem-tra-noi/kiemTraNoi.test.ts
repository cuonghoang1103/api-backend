/** Bài kiểm tra nói tiếng Anh. Chạy từ gốc repo: npx tsx --test 'frontend/src/app/language/[[]code]/kiem-tra-noi/kiemTraNoi.test.ts' */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CAC_CAP, CAC_PHAN, DIEM_TOI_DA, docLanTruoc, ghiLanTruoc, xepLoai, type BaiKiemTra, type CapNoi } from './kieu';

const GOC = 'frontend/src/app/language';
const BAI = CAC_CAP.map((c) => JSON.parse(readFileSync(`${GOC}/[code]/kiem-tra-noi/bai/${c.toLowerCase()}.json`, 'utf8')) as BaiKiemTra);
const VIET = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i;
const soTu = (s: string) => s.split(/\s+/).length;
const chu = (x: unknown): string[] => (typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.values(x).flatMap(chu) : []);

test('ba bài đủ bốn phần, chín câu; câu nào cũng có ý cần có, bài mẫu, cụm và lỗi', () => {
  assert.deepEqual(BAI.map((b) => b.cap), CAC_CAP);
  const id = BAI.flatMap((b) => b.cau.map((c) => c.id));
  assert.equal(new Set(id).size, id.length);
  for (const b of BAI) {
    assert.deepEqual(CAC_PHAN.map((p) => b.cau.filter((c) => c.phan === p).length), [4, 1, 2, 2], b.cap);
    assert.deepEqual([...new Set(b.cau.map((c) => c.phan))], CAC_PHAN, 'đúng thứ tự phần');
    for (const c of b.cau) {
      assert.equal(c.y.length, 3, c.id);
      assert.ok(c.cum.length >= 2 && c.loi.length === 2 && c.mau.length >= 3, c.id);
      assert.equal(!!c.boiCanh, c.phan === 'tinhHuong', c.id);
      assert.equal(c.goiY?.length ?? 0, c.phan === 'taKe' ? 4 : 0, c.id);
      assert.equal(c.giayChuanBi === 0, c.phan === 'khoiDong', c.id);
    }
  }
});

test('đúng tiếng ở từng chỗ, chữ sạch', () => {
  for (const b of BAI) {
    for (const s of chu(b)) { assert.equal(s, s.trim()); assert.equal(s, s.normalize('NFC')); assert.doesNotMatch(s, /[\uFFFD“”’–—]| {2,}|undefined/, s); }
    for (const c of b.cau) {
      for (const s of [c.hoi, ...[...c.mau, ...c.cum, ...(c.goiY ?? [])].map((x) => x.en), ...c.loi.flatMap((x) => [x.tranh, x.nen])]) assert.doesNotMatch(s, VIET, `${c.id}: ${s}`);
      for (const s of [c.nghia, ...c.y, ...c.mau.map((x) => x.vi), ...c.loi.map((x) => x.vi)]) assert.match(s, VIET, `${c.id}: ${s}`);
      for (const x of c.loi) assert.notEqual(x.tranh, x.nen, c.id);
    }
  }
});

test('bài mẫu nói vừa giờ của câu, và mức sau nói dài hơn mức trước', () => {
  const trung = BAI.map((b) => {
    const t = b.cau.map((c) => { const n = soTu(c.mau.map((m) => m.en).join(' ')); assert.ok((n / c.giayNoi) * 60 <= 115, `${c.id}: ${n} từ trong ${c.giayNoi} giây`); return n; });
    return t.reduce((x, y) => x + y, 0);
  });
  assert.ok(trung[0]! < trung[1]! && trung[1]! < trung[2]!, String(trung));
});

test('cụm nên dùng có thật trong bài mẫu, đa số', () => {
  const tach = (s: string) => s.toLowerCase().replace(/\+.*$/, '').split(/\.\.\.|[.,?]/).map((x) => x.trim()).filter((x) => x.length > 3);
  const tong = [0, 0];
  for (const c of BAI.flatMap((b) => b.cau)) {
    const mau = c.mau.map((m) => m.en).join(' ').toLowerCase();
    for (const x of c.cum) { tong[1]!++; if (tach(x.en).some((t) => mau.includes(t))) tong[0]!++; }
  }
  assert.ok(tong[0]! >= tong[1]! * 0.75, String(tong));
});

test('bảng tự chấm: sáu tiêu chí, ba mức khác nhau; đường học tiếp có thật', () => {
  for (const b of BAI) {
    assert.equal(b.tuCham.length * 2, DIEM_TOI_DA);
    assert.equal(new Set(b.tuCham.map((t) => t.ma)).size, 6);
    for (const t of b.tuCham) { assert.equal(new Set(t.muc).size, 3, t.ten); assert.ok(t.luyen.length > 20); }
    for (const x of [b.dat, b.chuaDat]) assert.ok(existsSync(`${GOC}/${x.href.replace('/language/en', '[code]')}/page.tsx`), x.href);
  }
});

test('xếp loại: chưa chấm đủ thì chưa có; còn tiêu chí 0 thì chưa sang mức sau', () => {
  const b = BAI[0]!, ma = b.tuCham.map((t) => t.ma);
  const d = (...x: number[]) => Object.fromEntries(ma.map((m, i) => [m, x[i]]));
  assert.equal(xepLoai(b, d(2, 2, 2)), null);
  assert.deepEqual([xepLoai(b, d(2, 2, 2, 2, 2, 2))!.loai, xepLoai(b, d(2, 2, 2, 2, 2, 2))!.luyen.length], ['sang', 0]);
  assert.equal(xepLoai(b, d(2, 2, 2, 1, 1, 1))!.loai, 'sang');
  const k = xepLoai(b, d(2, 2, 2, 2, 1, 0))!;
  assert.deepEqual([k.tong, k.loai, k.luyen.map((t) => t.ma)], [9, 'luyen', [ma[5], ma[4]]]);
  assert.equal(xepLoai(b, d(1, 1, 1, 1, 1, 1))!.loai, 'luyen');
  assert.equal(xepLoai(b, d(1, 1, 1, 1, 1, 0))!.loai, 'quayLai');
});

test('điểm lần trước: ghi theo từng mức, kho hỏng hay bị chặn không làm sập trang', () => {
  const m = new Map<string, string>(), kho = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } };
  ghiLanTruoc(kho, 'A2', { tong: 7, luc: 1 }); ghiLanTruoc(kho, 'B1', { tong: 9, luc: 2 });
  assert.deepEqual(docLanTruoc(kho), { A2: { tong: 7, luc: 1 }, B1: { tong: 9, luc: 2 } });
  for (const x of ['{', 'null', '[]', '{"A2":{"tong":99,"luc":1},"B2":5}']) { m.set('ctl:kiem-tra-noi', x); assert.deepEqual(docLanTruoc(kho), {}, x); }
  assert.deepEqual(docLanTruoc(null), {});
  ghiLanTruoc({ getItem: () => null, setItem: () => { throw new Error('đầy'); } }, 'A2' as CapNoi, { tong: 1, luc: 1 });
});
