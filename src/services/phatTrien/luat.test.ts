import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cauHoi } from './cauHoi.js';
import { catTieuDe, idChuDe, tenBuoi, tenIelts, tenNhatKy, tenTuDong } from './tenSuKien.js';
import { goiY } from './goiY.js';
import * as k from './kiemTra.js';
import { CAC_CHANG, vocDang, trangThai, diemCong, doVat, khoaViec, muc, tienDo, xpKhoiDiem } from './luat.js';
import { cachNgay, dauNgay, doiNgay, gioDiaPhuong, haiKy, MUI_GIO, ngayDiaPhuong, trongGio } from './ngay.js';

test('giữ mức cũ và làm tròn đúng phần trăm', () => {
  assert.equal(xpKhoiDiem(1, 0), 0);
  assert.equal(xpKhoiDiem(3, 101), 234);
  assert.deepEqual(muc(199), { xp: 199, level: 2, trongMuc: 99, canMuc: 100 });
  assert.equal(muc(200).level, 3);
  assert.equal(diemCong('TASK', 140), 10);
  assert.equal(diemCong('LANGUAGE', 150), 0);
  for (const loai of ['NOTE', 'MILESTONE', 'FOCUS']) assert.equal(diemCong(loai, 0), 0);
});

test('khoá việc và bài học, đồ vật theo mức, ưu tiên cột mốc', () => {
  assert.equal(khoaViec(5, null, '2027-01-01'), 'task:5');
  assert.equal(khoaViec(5, 'lesson:9', '2027-01-01'), 'lesson:9');
  assert.equal(khoaViec(5, 'lang:vocab:1', '2027-01-01'), 'lang:vocab:1:2027-01-01');
  assert.deepEqual(doVat(2), ['den-ban', 'chau-cay']);
  assert.equal(new Set(doVat(45)).size, 20);
  assert.equal(tienDo([], []).phanTram, 0);
  assert.equal(tienDo([], [{ done: true }]).phanTram, 100);
  assert.equal(tienDo([{ doneAt: null }, { doneAt: new Date(0) }], [{ done: true }]).phanTram, 50);
});

test('ngày lịch ở VN và hai lần chuyển giờ tại New York', () => {
  assert.equal(ngayDiaPhuong(new Date('2026-12-31T16:59:59.999Z'), MUI_GIO), '2026-12-31');
  assert.equal(ngayDiaPhuong(new Date('2026-12-31T17:00:00Z'), MUI_GIO), '2027-01-01');
  assert.equal(gioDiaPhuong(new Date('2026-12-31T17:00:00Z'), MUI_GIO), '00:00');
  const tz = 'America/New_York';
  for (const [ngay, gio] of [['2026-03-08', 23], ['2026-11-01', 25]] as const) {
    assert.equal(+dauNgay(doiNgay(ngay, 1), tz) - +dauNgay(ngay, tz), gio * 3600000);
    assert.equal(ngayDiaPhuong(new Date(+dauNgay(ngay, tz) - 1), tz), doiNgay(ngay, -1));
  }
  assert.equal(trongGio('00:30', '23:00', '06:00'), true);
  assert.equal(trongGio('06:00', '23:00', '06:00'), false);
  assert.equal(trongGio('09:00', '07:00', '22:00'), true);
});

test('hai kỳ liền nhau, 60 câu song ngữ không lặp qua tháng nhuận', () => {
  const { nay, truoc } = haiKy('2028-03-02');
  assert.equal(nay.den, '2028-03-02');
  assert.equal(cachNgay(truoc.tu, nay.den), 59);
  assert.equal(cachNgay(nay.tu, nay.den), 29);
  assert.equal(doiNgay(truoc.den, 1), nay.tu);
  const ds = Array.from({ length: 60 }, (_, i) => cauHoi(doiNgay(truoc.tu, i)));
  for (const key of ['id', 'vi', 'en'] as const) assert.equal(new Set(ds.map(d => d[key])).size, 60);
  assert.deepEqual(cauHoi(doiNgay(nay.den, 1)), ds[0]);
});

test('đang làm, nhẹ khi mệt, hạn, dời nhiều và giới hạn 1/3/5', () => {
  const now = new Date('2027-01-01T10:00Z');
  const ds = Array.from({ length: 6 }, (_, id) => ({ id, priority: 0, done: id === 5, goalId: null,
    dueAt: id === 0 ? new Date('2027-01-01T18:00Z') : null, focusStartedAt: null,
    estimateMinutes: id === 1 ? 5 : 30, postponedCount: id === 2 ? 3 : 0 }));
  const goi = (energy: number) => goiY(ds, energy, now, MUI_GIO);
  assert.deepEqual([1, 2, 3].map(x => goi(x).length), [1, 3, 5]);
  assert.equal(goi(1)[0].lyDo.ma, 'NHE_TRUOC');
  assert.deepEqual(goi(2)[0].lyDo, { ma: 'HAN_GAN', bien: { con: 1 } });
  assert.equal(goi(2)[1].lyDo.ma, 'DOI_NHIEU');
  assert.equal(goiY([{ ...ds[0], focusStartedAt: now }], 1, now, MUI_GIO)[0].lyDo.ma, 'TIEP_TUC');
  assert.deepEqual(goiY([ds[5]], 1, now, MUI_GIO), []);
});

test('loại ngày giả, múi giờ sai, liên kết mạo danh đường nội bộ và trường tự cộng điểm', () => {
  for (const linkUrl of ['//evil.test', '/\\evil.test', 'javascript:alert(1)', 'http://a.test', 'https:///a.test', '/\t/b']) {
    assert.equal(k.link.safeParse(linkUrl).success, false);
  }
  for (const url of ['/abc?x=1', 'https://example.com/a']) assert.equal(k.link.safeParse(url).success, true);
  for (const x of [{ date: '2027-02-29' }, { dueAt: '2027-02-29T11:00:00Z' }, { xp: 999 }, { title: 'a'.repeat(501) }, { activityKey: 'task:1' }])
    assert.equal(k.viec.safeParse({ title: 'Đọc', ...x }).success, false);
  assert.ok(k.ngay.safeParse('2028-02-29').success);
  assert.ok(!k.thang.safeParse('2027-13').success);
  for (const tz of ['Sai/Gio', '+02:00', '']) assert.equal(k.timezone.safeParse(tz).success, false);
});

test('chặng, nội suy mỗi mức và giới hạn chiều cao', () => {
  assert.deepEqual(CAC_CHANG.map(c => c.tuMuc), [1, 5, 12, 25, 45]);
  assert.equal(vocDang(1).cao, 0.74);
  for (const c of CAC_CHANG) {
    assert.equal(vocDang(c.tuMuc).chang, c.chang);
    if (c.tuMuc > 1) assert.equal(vocDang(c.tuMuc - 1).chang, c.chang - 1);
  }
  for (let i = 1; i < 45; i++) assert.ok(vocDang(i).cao < vocDang(i + 1).cao);
  assert.equal(vocDang(500).cao, 1);
});

test('thứ tự trạng thái và biên giờ ngủ địa phương', () => {
  assert.equal(trangThai('23:00', true, 3, false, 1), 'TAP_TRUNG');
  assert.equal(trangThai('22:30', false, 2, false, 3), 'VUA_VE');
  assert.equal(trangThai('22:30', false, 2, true, 3), 'NGU');
  assert.equal(trangThai('04:59', false, 0, false, 3), 'NGU');
  assert.equal(trangThai('05:00', false, 0, false, 1), 'MET');
  assert.equal(trangThai('22:29', false, 0, false, 3), 'KHOE');
  assert.equal(trangThai('12:00', false, 0, false, null), 'THUONG');
});

test('nhập vai, thư có đúng một điều kiện mở', () => {
  for (const companion of ['cuongmini', 'kodo', 'hunto', 'lysi', 'akili']) assert.ok(k.hoSo.safeParse({ companion }).success);
  assert.ok(!k.hoSo.safeParse({ companion: 'coder' }).success);
  assert.ok(!k.hoSo.safeParse({ avatarName: 'x'.repeat(41) }).success);
  for (const input of [{}, { afterDays: 29 }, { openOn: '2027-02-30' }, { openLevel: 0 }, { openLevel: 2, afterDays: 30 }])
    assert.ok(!k.thu.safeParse({ body: 'Thư', ...input }).success);
  for (const afterDays of [30, 90, 365]) assert.ok(k.thu.safeParse({ body: 'Thư', afterDays }).success);
});

test('tiêu đề sự kiện giữ hai ngôn ngữ và không cắt đôi ký tự Unicode', () => {
  const dai = '😀'.repeat(400);
  assert.equal(catTieuDe(dai), '😀'.repeat(300));
  assert.equal(catTieuDe(dai + '|||Việt'), '😀'.repeat(293) + '|||Việt');
  assert.equal(catTieuDe('Text|||' + dai), 'Text|||' + '😀'.repeat(293));
  assert.equal(tenTuDong('Bài học'), 'Bài học|||Bài học');
  assert.equal(tenTuDong('Raw ||| Thô'), 'Raw ||| Thô');
  assert.ok(k.viec.safeParse({ title: 'x', linkLabel: 'x'.repeat(600) }).success);
  assert.ok(!k.viec.safeParse({ title: 'x', linkLabel: 'x'.repeat(601) }).success);
});

test('tên buổi theo kỹ năng và chủ đề, mã lạ không lọt ra nhật ký', () => {
  assert.equal(idChuDe('vocab:34'), 34);
  assert.equal(idChuDe('vocab:34:1'), null);
  assert.equal(idChuDe('vocab:99999999999'), null);
  assert.deepEqual(tenBuoi({ nn: 'ja', lessonKey: 'vocab:34', chuDe: 'Food|||Đồ ăn' }),
    { skill: 'VOCAB', title: 'Japanese vocabulary: Food|||Từ vựng tiếng Nhật: Đồ ăn' });
  assert.equal(tenBuoi({ nn: 'ja', lessonKey: 'vocab:34' }).title, 'Japanese vocabulary|||Từ vựng tiếng Nhật');
  assert.equal(tenBuoi({ nn: 'zh', chuDe: 'Mua vé tàu' }).title, 'Chinese practice: Mua vé tàu|||Luyện tiếng Trung: Mua vé tàu');
  assert.equal(tenBuoi({ nn: 'zh', lessonKey: 'xyz:4', chuDe: 'unknown_key' }).title, 'Chinese practice|||Luyện tiếng Trung');
  for (const [kind, skill, vi] of [['listenings', 'LISTEN', 'Nghe'], ['readings', 'READ', 'Đọc'],
    ['speakings', 'SPEAK', 'Nói'], ['writings', 'WRITE', 'Viết'], ['vocab', 'VOCAB', 'Từ vựng']]) {
    const b = tenIelts('stage1', kind, 'unknown-324');
    assert.equal(b.skill, skill);
    assert.equal(b.title.split('|||')[1], vi + ' tiếng Anh');
    assert.ok(!b.title.includes('unknown'));
  }
});

test('sách, bài, câu và nhật ký cũ có tên đọc được', () => {
  for (const [stage, muc, vi] of [
    ['nen-tang', 'ngay-01', 'Nền tảng tiếng Anh: ngày 1'], ['nentang1', 'a0d1-nghe-hieu', 'Nền tảng tiếng Anh: ngày 1'],
    ['sach2', 't2d14-doc', 'IELTS tập 2: ngày 14'], ['giaotiep1', 'gtd7-nghe', 'Giao tiếp tiếng Anh: ngày 7'],
    ['dekirucau1', 'cn25-kiem', 'Luyện câu tiếng Nhật: câu 25'], ['ch1', 'b1-chao', 'Tiếng Trung: bài 1'],
    ['jp1', 'b0-chao-hoi', 'Tiếng Nhật: bài 0'], ['khong-biet', 'muc-12', 'Luyện tiếng Anh'],
  ]) assert.equal(tenIelts(stage, 'bai', muc).title.split('|||')[1], vi);
  const cu = { language: 'en', skill: null, taskId: null, title: 'nen-tang · ngay-01', sourceKey: 'lang:ielts:3:2027-01-01' };
  assert.equal(tenNhatKy(cu), 'English foundations: day 1|||Nền tảng tiếng Anh: ngày 1');
  assert.equal(tenNhatKy({ ...cu, language: 'ja', title: 'Tiếng Nhật · vocab:34', sourceKey: 'lang:vocab:34:2027-01-01' }),
    'Japanese vocabulary|||Từ vựng tiếng Nhật');
  assert.equal(tenNhatKy({ ...cu, sourceKey: 'manual:3' }), cu.title);
});
