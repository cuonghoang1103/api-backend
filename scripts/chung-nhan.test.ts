/** Tờ chứng nhận: chữ hai phía trùng nhau, chữ không tràn/không đè dấu, bản tiếng Anh sạch chữ Việt. Không cần CSDL. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as web from '../frontend/src/components/chungNhan/chu.js';
import { coChuTo, rongEm } from '../frontend/src/components/chungNhan/coChu.js';
import { boTri } from '../src/services/chungNhan/boTri.js';
import * as may from '../src/services/chungNhan/chu.js';
import { H, W, hoaVan, raSvg } from '../src/services/chungNhan/hoaVan.js';
import { chuVeDuoc, rong } from '../src/services/chungNhan/phong.js';

const GOC: may.ToGiay = { ma: 'CT-2026-7K3F9A2M', loai: 'HOAN_THANH', ten: 'Hoàng Nghĩa Cường', khoa: 'Git & GitHub', soBai: 140, diem: 92, hang: 2, ngayCap: new Date('2026-12-19T18:30:00Z'), theoMonFptu: true };
const TEN = ['Hoàng Nghĩa Cường', 'Vi', 'Công Tằng Tôn Nữ Nguyễn Phước Hoàng Phương Quỳnh Trang', 'NGUYỄN HOÀNG PHƯƠNG TRƯỜNG MẠNH DŨNG', 'Nguyễn Thị Phương Thảo Nguyên', 'Wolfeschlegelsteinhausenbergerdorff'.repeat(2)];
const KHOA = ['Git & GitHub', 'Mathematics for Engineering, Calculus and Linear Algebra for Software Engineers|||Toán cho ngành Kỹ thuật, Giải tích và Đại số tuyến tính cho kỹ sư phần mềm', `${'Very long course title '.repeat(11)}|||${'Tên khoá học rất dài để thử '.repeat(9)}`];
const LOAI = ['HOAN_THANH', 'DAT', 'LO_TRINH', 'GIAI'] as const;

test('chữ trên web và trên PDF giống hệt nhau', () => {
  for (const nn of ['vi', 'en'] as const) for (const loai of LOAI) for (const soBai of [null, 12]) for (const f of [true, false]) {
    const t = { ...GOC, loai, soBai, theoMonFptu: f }; const w = { ...t, certificateNumber: t.ma, courseTitle: t.khoa, userName: t.ten, issuedAt: t.ngayCap!.toISOString() };
    assert.equal(web.tenLoai(w, nn), may.tenLoai(t, nn)); assert.equal(web.lyDo(w, nn), may.lyDo(t, nn)); assert.equal(web.mienTru(f, nn), may.mienTru(f, nn));
    assert.equal(web.ngay(w.issuedAt, nn), may.ngay(t.ngayCap, nn)); assert.equal(web.tieuDeChiaSe(w, nn), may.tieuDeChiaSe(t, nn));
    for (const k of ['trao', 'soan', 'an'] as const) assert.equal(web.TREN_TO[nn][k], may.CHU[nn][k]);
  }
  assert.equal(may.ngay(GOC.ngayCap, 'vi'), '20/12/2026', 'giờ Việt Nam, không phải UTC');
});

test('mọi tổ hợp tên và khoá: không tràn ngang, không đè con dấu, không ra ngoài viền', () => {
  for (const nn of ['vi', 'en'] as const) for (const loai of LOAI) for (const ten of TEN) for (const khoa of KHOA) for (const mienTru of [false, true]) {
    const b = boTri({ ...GOC, loai, ten, khoa }, nn, { mienTru }); const vi = `${nn} ${loai} ${ten.slice(0, 20)} ${khoa.slice(0, 15)} ${mienTru}`;
    const giua = b.chu.filter((c) => c.neo === 'giua');
    for (const c of giua) assert.ok(rong(c.s, c.phong, c.co, c.dan) <= 0.79 * W, `${vi}: "${c.s}" rộng quá`);
    const tren = giua.filter((c) => c.y < b.dau.y + b.dau.h / 2);
    for (const c of tren) assert.ok(c.y + c.co * 0.12 < b.dau.y, `${vi}: "${c.s}" đè dấu`);
    for (let i = 1; i < tren.length; i++) assert.ok(tren[i]!.y > tren[i - 1]!.y, vi);
    for (const c of b.chu) assert.ok(c.y < H - 105 && c.y > 100, `${vi}: "${c.s}" ra ngoài viền`);
    if (mienTru) assert.ok(b.chu.some((c) => c.s.includes(nn === 'vi' ? 'không phải văn bằng' : 'not a degree')), vi);
    // Bản web: ước bề rộng phải dư so với đo thật.
    const l = may.lyDo({ ...GOC, loai }, nn); const w = coChuTo({ ten, khoa: may.phan(khoa, nn), lyDo: l, loai: may.tenLoai({ loai, hang: 2 }, nn) });
    assert.ok(w.k > 0.5 && w.ten >= 2.2, vi); assert.ok(rong(ten, 'nghieng', 1) <= rongEm(ten) * 1.02, `${ten}: ước hẹp hơn thật`); assert.ok(rong(may.phan(khoa, nn), 'chan', 1) <= rongEm(may.phan(khoa, nn)) * 1.02, khoa);
  }
});

test('bản tiếng Anh không còn chữ Việt, kể cả không dấu', () => {
  for (const loai of LOAI) {
    const b = boTri({ ...GOC, loai, ten: 'Ann Lee' }, 'en', { mienTru: true }); const s = b.chu.map((c) => c.s).join(' ');
    assert.doesNotMatch(s, /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i); assert.doesNotMatch(s, /\b(cua|khoa|chung nhan|ngay|bai|diem)\b/i);
    if (loai !== 'GIAI') assert.match(b.dau.ten, /-en$/, 'con dấu bản Anh không khắc chữ Việt');
  }
});

test('hoa văn: cùng mã giống nhau, khác mã khác nhau; ký tự lạ bị bỏ, dấu tiếng Việt giữ đủ', () => {
  assert.equal(raSvg(hoaVan('CT-2026-A')), raSvg(hoaVan('CT-2026-A'))); assert.notEqual(raSvg(hoaVan('CT-2026-A')), raSvg(hoaVan('CT-2026-B')));
  assert.equal(chuVeDuoc('Nguyễn 🎉 Ỷ Lan 王'), 'Nguyễn Ỷ Lan');
  const viet = 'aăâeêioôơuưyđAĂÂEÊIOÔƠUƯYĐ'; const dau = ['', '\u0300', '\u0301', '\u0309', '\u0303', '\u0323'];
  for (const p of ['thuong', 'dam', 'dam7', 'chan', 'nghieng'] as const) for (const c of viet) for (const d of dau) { const s = (/[đĐ]/.test(c) ? c : c + d).normalize('NFC'); assert.equal(chuVeDuoc(s, p), s, `${p} thiếu ${s}`); }
});

test('tên hiện trên tờ không bao giờ là email hay tên đăng nhập', () => {
  assert.equal(may.tenHienThi({ fullName: null, displayName: null }), ''); assert.equal(may.tenHienThi({ fullName: 'a@b.com', displayName: ' Minh  Anh ' }), 'Minh Anh');
});

test('mã trên đường dẫn: giải mã được thì hiện chữ, rác thì hiện nguyên văn chứ không ném lỗi', () => {
  assert.equal(web.giaiMa('CT-2026-A%20B'), 'CT-2026-A B'); assert.equal(web.giaiMa('%E0%A4%A'), '%E0%A4%A'); assert.equal(web.giaiMa('a'.repeat(200)).length, 64);
});
