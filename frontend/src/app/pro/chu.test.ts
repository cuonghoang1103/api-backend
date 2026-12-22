import assert from 'node:assert/strict';
import test from 'node:test';
import { CHU_PRO, mucDangCo, nhanGoi, QUYEN_HIEN_TAI, quyenTuApi } from './chu';

test('hai bản cùng khung: số nhóm, số mục, mục nào có nhãn; bản EN không lẫn tiếng Việt', () => {
  const khung = (l: 'vi' | 'en') => CHU_PRO[l].nhom.map((g) => g.items.map((i) => [!!i.badge, i.can]));
  assert.deepEqual(khung('en'), khung('vi'));
  // "đ" là ký hiệu tiền nên không tính.
  assert.doesNotMatch(JSON.stringify(CHU_PRO.en), /[ăâêôơưạảấầẩậắằặẻẽếềểệịọỏốồổộớờởợụủứừửự]/i);
});

test('Academy đang miễn phí ⇒ /pro không bán "mở mọi khoá"; đổi cấu hình thì hiện lại, vị trí icon giữ nguyên', () => {
  for (const l of ['vi', 'en'] as const) {
    const hoc = CHU_PRO[l].nhom[2]!;
    assert.deepEqual(mucDangCo(hoc).map((x) => x.i), [1, 2, 3]);
    assert.deepEqual(mucDangCo(hoc, quyenTuApi({ data: { proMoThemKhoa: true } })).map((x) => x.i), [0, 1, 2, 3]);
  }
});

test('quyenTuApi: hỏng / thiếu / sai kiểu ⇒ mặc định an toàn', () => {
  for (const x of [null, undefined, '', {}, { data: null }, { data: { proMoThemKhoa: 'true' } }]) assert.deepEqual(quyenTuApi(x), QUYEN_HIEN_TAI);
});

test('nhãn gói tiếng Anh dựng từ số liệu; tiếng Việt giữ nhãn admin đặt', () => {
  assert.equal(nhanGoi({ badge: 'Tiết kiệm 33%', popular: false, savingPercent: 33 }, 'en'), 'Save 33%');
  assert.equal(nhanGoi({ badge: 'Phổ biến nhất', popular: true, savingPercent: 50 }, 'en'), 'Most popular');
  assert.equal(nhanGoi({ badge: null, popular: false, savingPercent: 0 }, 'en'), null);
  assert.equal(nhanGoi({ badge: 'Phổ biến nhất', popular: true, savingPercent: 50 }, 'vi'), 'Phổ biến nhất');
});
