import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import { boVe, kiemVe, nguoiTuAppCu, nhoAppCu, taoVe, xoaSoVeChoTest } from './veNghe.js';

const T0 = 1_790_000_000_000;
beforeEach(() => xoaSoVeChoTest());

describe('vé nghe nhạc', () => {
  it('vé đúng: trả người, sửa một ký tự hoặc đổi phạm vi là hỏng', () => {
    const ve = taoVe(42, 'n', 600, T0);
    assert.deepEqual(kiemVe(ve, 'n', 7, T0 + 1000), { ok: true, userId: 42 });
    assert.deepEqual(kiemVe(ve, 's7', 7, T0), { ok: false, lyDo: 'sai' });
    const [u, e, p, k] = ve.split('.');
    assert.equal(kiemVe([(43).toString(36), e, p, k].join('.'), 'n', 7, T0).ok, false, 'không đổi được sang người khác');
    assert.equal(kiemVe([u, (9e9).toString(36), p, k].join('.'), 'n', 7, T0).ok, false, 'không tự gia hạn được');
    for (const rac of ['', '...', 'a.b.c.d', ve + 'x', 'x'.repeat(500)]) assert.equal(kiemVe(rac, 'n', 7, T0).ok, false);
  });
  it('hết hạn: bài đang nghe được nghe tiếp, bài khác thì không', () => {
    const ve = taoVe(1, 'n', 600, T0);
    assert.equal(kiemVe(ve, 'n', 7, T0 + 590_000).ok, true);
    assert.equal(kiemVe(ve, 'n', 7, T0 + 700_000).ok, true, 'cùng bài, vừa nạp cách đây 110 giây');
    assert.deepEqual(kiemVe(ve, 'n', 8, T0 + 700_000), { ok: false, lyDo: 'het-han' });
    assert.deepEqual(kiemVe(ve, 'n', 7, T0 + 700_000 + 16 * 60_000), { ok: false, lyDo: 'het-han' }, 'bỏ đó quá 15 phút');
  });
  it('một vé không sống quá 4 giờ dù nạp liên tục', () => {
    const ve = taoVe(1, 'n', 600, T0);
    let cuoi = true;
    for (let p = 0; p <= 250; p += 10) cuoi = kiemVe(ve, 'n', 7, T0 + p * 60_000 - (p ? 1 : 0)).ok;
    assert.equal(cuoi, false);
  });
  it('boVe gỡ vé, giữ phần còn lại', () => {
    assert.equal(boVe('https://a/b?ve=1.2.n.x'), 'https://a/b');
    assert.equal(boVe('/s/1?a=1&ve=x&b=2'), '/s/1?a=1&b=2');
    assert.equal(boVe('/s/1?ve=x&b=2'), '/s/1?b=2');
    assert.equal(boVe('/s/1?a=1'), '/s/1?a=1');
  });
  it('app desktop cũ: đúng IP + dấu app + đúng bài vừa cấp, 20 phút, phát không gia hạn', () => {
    const app = { headers: { origin: 'app://cuongthai' }, ip: '1.1.1.1' };
    nhoAppCu(app, 5, [7], T0);
    assert.equal(nguoiTuAppCu(app, 7, T0 + 1000), 5);
    assert.equal(nguoiTuAppCu(app, 8, T0 + 1000), null, 'bài chưa được cấp');
    assert.equal(nguoiTuAppCu({ ...app, ip: '2.2.2.2' }, 7, T0 + 1000), null);
    assert.equal(nguoiTuAppCu({ headers: { 'user-agent': 'curl/8' }, ip: '1.1.1.1' }, 7, T0 + 1000), null);
    assert.equal(nguoiTuAppCu(app, 7, T0 + 19 * 60_000), 5);
    assert.equal(nguoiTuAppCu(app, 7, T0 + 21 * 60_000), null, 'lần phát ở phút 19 không kéo dài hạn');
    nhoAppCu(app, 6, [9], T0);
    assert.equal(nguoiTuAppCu(app, 7, T0 + 1000), null, 'tài khoản khác cùng IP thay sổ cũ');
    nhoAppCu({ headers: { 'user-agent': 'Mozilla' }, ip: '3.3.3.3' }, 5, [7], T0);
    assert.equal(nguoiTuAppCu({ ...app, ip: '3.3.3.3' }, 7, T0), null, 'trình duyệt thường không mở cửa cho app');
  });
});
