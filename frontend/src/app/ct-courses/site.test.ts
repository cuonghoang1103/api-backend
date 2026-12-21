import assert from 'node:assert/strict';
import test from 'node:test';
import { theoPhatHanh } from '../../components/appsite/phatHanh';
import type { AppSite } from '../../components/appsite/types';
import { conSoTuApi } from './conSo';
import { CTCOURSES_EN as EN } from './site.en';
import { CTCOURSES_VI as VI } from './site.vi';

test('hai ngôn ngữ cùng khung và cùng giá; bản EN không lẫn tiếng Việt', () => {
  const khung = (s: AppSite) => ({
    tinhNang: s.tinhNang.map((t) => [t.id, t.chiTiet.length, t.anh, t.anhIpad]),
    huongDan: s.huongDan.map((n) => [n.id, n.buoc.map((b) => [b.anh, !!b.meo, !!b.chuaCo])]),
    hoiDap: s.hoiDap.map((c) => !!c.dapChuaCo), pro: s.pro?.bang.map((d) => [d.free === '✓', d.pro === '✓']),
    capNhat: s.capNhat.map((b) => [b.phienBan, b.muc.length]), quyTac: s.congDong.quyTac.length,
    lienKet: s.congDong.lienKet.map((l) => l.href), anh: s.anhChay.map((a) => a.anh),
  });
  assert.deepEqual(khung(EN), khung(VI));
  for (const g of ['49.000 ₫', '399.000 ₫']) for (const s of [VI, EN]) assert.ok(s.pro!.gia.includes(g));
  const chu = JSON.stringify({ ...EN, gioiThieu: { ...EN.gioiThieu, nguoiLam: '' } });
  assert.doesNotMatch(chu, /[ăâđêôơưạảấầẩậắằặẻẽếềểệịọỏốồổộớờởợụủứừửự]/i);
});

test('app chưa lên store: không câu nào bảo mở App Store hay quét QR', () => {
  for (const s of [VI, EN]) {
    const chu = JSON.stringify(theoPhatHanh(s, false), (k, v) => (k === 'chuaCo' || k === 'dapChuaCo' ? undefined : v));
    assert.doesNotMatch(chu, /Mở App Store|quét mã QR|Open the App Store|scan the QR/i);
    assert.match(JSON.stringify(theoPhatHanh(s, true)), /QR/);
  }
});

test('conSoTuApi: đúng nguồn, thiếu thì bỏ ô chứ không in 0', () => {
  assert.deepEqual(conSoTuApi({ tong: { khoa: 97, bai: 7164 } }, { exercises: 12339, graded: 4868 }, 'vi').map((x) => x.so), ['97', '7.164', '12.339', '4.868']);
  assert.deepEqual(conSoTuApi(null, { exercises: 12339 }, 'en'), [{ so: '12,339', nhan: 'Code Lab problems' }]);
});
