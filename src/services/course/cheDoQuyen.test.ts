import assert from 'node:assert/strict';
import { it } from 'node:test';
import { apDung, hieuLuc, MAC_DINH, truongQuyen, type CauHinhQuyen, type KhoaXet } from './cheDoQuyen.js';

const T = Date.parse('2027-01-10T00:00:00Z');
const NGAY = 86_400_000;
const k = (x: Partial<KhoaXet> = {}): KhoaXet => ({ id: 7, semesterId: null, accessType: 'FREE', isFree: true, price: 0, ...x });
const cfg = (x: Partial<CauHinhQuyen> = {}): CauHinhQuyen => ({ ...structuredClone(MAC_DINH), ...x });
const map = (c: KhoaXet) => new Map([[String(c.id), c]]);

it('chưa ai đặt gì ⇒ đúng hành vi cũ: FREE vẫn FREE, PAID/CODE trong CSDL giữ nguyên và KHÔNG giữ quyền người ghi danh hồi miễn phí', () => {
  assert.equal(hieuLuc(k(), cfg()).kieu, 'FREE');
  assert.deepEqual([hieuLuc(k({ accessType: 'PAID', isFree: false, price: 9 }), cfg()).kieu, hieuLuc(k({ accessType: 'PAID', isFree: false, price: 9 }), cfg()).giuTu], ['PAID', null]);
  assert.equal(hieuLuc(k({ accessType: 'CODE', isFree: false }), cfg()).kieu, 'CODE');
});

it('mức chung chỉ tác động đúng phạm vi; lựa chọn riêng của khoá thắng', () => {
  const c = cfg({ chung: { courses: { cheDo: 'PRO' }, academy: { cheDo: 'FREE' } }, khoa: { 8: { cheDo: 'FREE' } } });
  assert.equal(hieuLuc(k(), c).kieu, 'PRO');
  assert.equal(hieuLuc(k({ semesterId: 3 }), c).kieu, 'FREE');
  assert.equal(hieuLuc(k({ id: 8 }), c).kieu, 'FREE');
});

it('miễn phí tới ngày X rồi tự thành PRO; ai ghi danh trong đợt miễn phí được giữ quyền', () => {
  const toi = new Date(T + NGAY).toISOString();
  const c = cfg({ khoa: { 7: { cheDo: 'PRO', mienPhiToi: toi, doiLuc: new Date(T).toISOString() } } });
  assert.deepEqual([hieuLuc(k(), c, T).kieu, hieuLuc(k(), c, T).mienPhiToi], ['FREE', toi]);
  const sau = hieuLuc(k(), c, T + 2 * NGAY);
  assert.equal(sau.kieu, 'PRO');
  assert.equal(sau.giuTu?.toISOString(), toi);
  assert.equal(hieuLuc(k(), { ...c, giuNguoiCu: false }, T + 2 * NGAY).giuTu, null);
});

it('apDung: mốc giữ quyền chỉ đặt khi khoá ĐANG miễn phí; PRO → PAID giữ mốc cũ; sửa số bài thử không dời mốc', () => {
  const a = apDung(cfg(), { khoa: { 7: { cheDo: 'PRO' } } }, map(k()), T);
  assert.equal(a.khoa[7]!.doiLuc, new Date(T).toISOString());
  const b = apDung(a, { khoa: { 7: { cheDo: 'PAID' } }, gia: { 7: 100000 } }, map(k()), T + NGAY);
  assert.equal(b.khoa[7]!.doiLuc, new Date(T).toISOString());
  const c = apDung(b, { khoa: { 7: { cheDo: 'PAID', soBaiThu: 0 } } }, map(k({ price: 100000 })), T + 5 * NGAY);
  assert.equal(c.khoa[7]!.doiLuc, new Date(T).toISOString());
  assert.equal(c.phienBan, 3);
  assert.equal(hieuLuc(k(), c, T + 6 * NGAY).soBaiThu, 0);
});

it('apDung chặn dữ liệu sai: PAID không giá, số bài thử ngoài 0–5, mức chung PAID, khoá lạ', () => {
  assert.throws(() => apDung(cfg(), { khoa: { 7: { cheDo: 'PAID' } } }, map(k())), /giá/);
  assert.throws(() => apDung(cfg(), { khoa: { 7: { cheDo: 'PRO', soBaiThu: 6 } } }, map(k())), /0 tới 5/);
  assert.throws(() => apDung(cfg(), { chung: { courses: { cheDo: 'PAID' as never } } }, map(k())), /chế độ/);
  assert.throws(() => apDung(cfg(), { khoa: { 9: { cheDo: 'PRO' } } }, map(k())), /Không có khoá/);
});

it('truongQuyen: khoá miễn phí/Pro không mang giá của lần trả phí trước', () => {
  const c = k({ accessType: 'PAID', isFree: false, price: 100000 });
  assert.deepEqual(truongQuyen({ ...c, discountPrice: 5 }, cfg({ khoa: { 7: { cheDo: 'FREE' } } })), { accessType: 'FREE', isFree: true, price: 0, discountPrice: undefined, mienPhiToi: null });
  assert.equal(truongQuyen(c, cfg()).price, 100000);
});
