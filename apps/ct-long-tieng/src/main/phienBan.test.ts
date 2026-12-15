/**
 * L4b — phiên bản theo lượt trên đĩa: lưu / đọc / mục lục / trần 30 bản / dự án cũ không có `.phien-ban`.
 * Chạy trên thư mục tạm (không đụng thư viện thật).
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
vi.mock('./doVideo', () => ({ doTep: async () => null }));
import { duAnMoi, TEP_DU_AN, type DuAn } from '../shared/duAn';
import { apDung } from '../shared/lenh';
import { TEP_MUC_LUC, THU_MUC_PHIEN_BAN } from '../shared/phienBan';
import { docPhienBan, dsPhienBan, luuPhienBan, xoaPhienBan } from './phienBan';

const GOC = fs.mkdtempSync(path.join(os.tmpdir(), 'ctlt-l4b-pb-'));
const MUC = 'Mục thử L4b';
const truoc = (): DuAn => ({ ...duAnMoi(), chuoi: [{ id: 'c1', nguon: '', a: 0, b: 20, amLuong: 1, tat: false }] } as never);
const sauSo = (i: number): DuAn => apDung(truoc(), { loai: 'themChu', noiDung: `Chữ ${i}`, batDau: 0, ketThuc: 2 }).duAn;
const tmPb = () => path.join(GOC, MUC, THU_MUC_PHIEN_BAN);

beforeEach(() => {
  fs.rmSync(path.join(GOC, MUC), { recursive: true, force: true });
  fs.mkdirSync(path.join(GOC, MUC), { recursive: true });
});
afterAll(() => fs.rmSync(GOC, { recursive: true, force: true }));

describe('phiên bản theo lượt (đĩa)', () => {
  it('dự án cũ không có .phien-ban ⇒ danh sách rỗng, không tạo thư mục, tệp dự án không bị đụng', async () => {
    fs.writeFileSync(path.join(GOC, MUC, TEP_DU_AN), JSON.stringify(truoc()));
    const r = await dsPhienBan(GOC, MUC);
    expect(r.ds).toEqual([]);
    expect(r.tran).toEqual({ so: 30, dungLuong: 40 * 1024 * 1024 });
    expect(fs.existsSync(tmPb())).toBe(false);
    expect(await docPhienBan(GOC, MUC, 'pb-20261216-120000-abc')).toBeNull();
    expect(fs.readdirSync(path.join(GOC, MUC))).toEqual([TEP_DU_AN]);
  });

  it('lưu một bản ⇒ tệp + mục lục; đọc lại trước / sau; lượt không đổi ⇒ bỏ qua', async () => {
    const r = await luuPhienBan(GOC, MUC, { cau: 'Thêm chữ', nguon: 'cuongmini', soLenh: 1, soBuoc: 2, truoc: truoc(), sau: sauSo(1), luc: Date.now() });
    expect(r.ok).toBe(true);
    expect(r.meta).toMatchObject({ cau: 'Thêm chữ', nguon: 'cuongmini', soLenh: 1, soBuoc: 2, tomTat: { lop: { them: 1, xoa: 0, sua: 0 } } });
    expect(fs.existsSync(path.join(tmPb(), `${r.meta!.id}.json`))).toBe(true);
    expect(JSON.parse(fs.readFileSync(path.join(tmPb(), TEP_MUC_LUC), 'utf8'))).toHaveLength(1);
    const pb = await docPhienBan(GOC, MUC, r.meta!.id);
    expect(pb?.truoc.lop).toHaveLength(0);
    expect(pb?.sau.lop).toHaveLength(1);
    expect(await luuPhienBan(GOC, MUC, { truoc: truoc(), sau: { ...truoc(), capNhat: 'x' } })).toMatchObject({ ok: true, boQua: expect.any(String) });
    expect((await dsPhienBan(GOC, MUC)).ds).toHaveLength(1);
    expect((await luuPhienBan(GOC, MUC, { truoc: truoc() })).ok).toBe(false);
    expect((await luuPhienBan(GOC, '../ngoai', { truoc: truoc(), sau: sauSo(1) })).ok).toBe(false);
  });

  it('trần 30 bản: lưu 33 bản ⇒ còn 30, ba bản cũ nhất bị xoá cả tệp; mới nhất đứng đầu', async () => {
    const t0 = Date.now() - 100_000;
    const ids: string[] = [];
    await Promise.all(Array.from({ length: 33 }, async (_, i) => {
      const r = await luuPhienBan(GOC, MUC, { cau: `Lượt ${i}`, truoc: truoc(), sau: sauSo(i), luc: t0 + i * 1000 });
      ids[i] = r.meta!.id;
    }));
    const { ds, tongDungLuong } = await dsPhienBan(GOC, MUC);
    expect(ds).toHaveLength(30);
    expect(ds[0].cau).toBe('Lượt 32');
    expect(ds[29].cau).toBe('Lượt 3');
    for (const i of [0, 1, 2]) expect(fs.existsSync(path.join(tmPb(), `${ids[i]}.json`))).toBe(false);
    expect(fs.readdirSync(tmPb()).filter((t) => t.startsWith('pb-'))).toHaveLength(30);
    expect(tongDungLuong).toBe(ds.reduce((s, x) => s + x.dungLuong, 0));
  });

  it('mục lục mất / hỏng ⇒ dựng lại từ các tệp bản', async () => {
    const a = await luuPhienBan(GOC, MUC, { cau: 'A', truoc: truoc(), sau: sauSo(1), luc: 1_000_000 });
    const b = await luuPhienBan(GOC, MUC, { cau: 'B', truoc: truoc(), sau: sauSo(2), luc: 2_000_000 });
    fs.writeFileSync(path.join(tmPb(), TEP_MUC_LUC), '{hỏng');
    expect((await dsPhienBan(GOC, MUC)).ds.map((x) => x.id)).toEqual([b.meta!.id, a.meta!.id]);
    fs.rmSync(path.join(tmPb(), TEP_MUC_LUC));
    fs.writeFileSync(path.join(tmPb(), 'pb-20261216-000000-zz.json'), 'rác'); // tệp bản hỏng ⇒ bỏ qua
    expect((await dsPhienBan(GOC, MUC)).ds).toHaveLength(2);
  });
});

describe('xoá phiên bản (chỉ người dùng bấm)', () => {
  const tepPb = () => fs.readdirSync(tmPb()).filter((t) => t.startsWith('pb-')).sort();
  const mucLuc = () => (JSON.parse(fs.readFileSync(path.join(tmPb(), TEP_MUC_LUC), 'utf8')) as Array<{ id: string }>).map((x) => x.id);
  const ba = async () => {
    const r = [];
    for (let i = 0; i < 3; i++) r.push((await luuPhienBan(GOC, MUC, { cau: `L${i}`, truoc: truoc(), sau: sauSo(i), luc: 1_000_000 + i * 1000 })).meta!.id);
    return r;
  };

  it('xoá một ⇒ tệp mất, mục lục ghi lại đúng 2 bản, tệp dự án không bị đụng', async () => {
    fs.writeFileSync(path.join(GOC, MUC, TEP_DU_AN), '{"giu":1}');
    const [a, b, c] = await ba();
    const r = await xoaPhienBan(GOC, MUC, { id: b });
    expect(r).toMatchObject({ ok: true, daXoa: [b] });
    expect(r.ds.map((x) => x.id)).toEqual([c, a]);
    expect(r.tongDungLuong).toBe(r.ds.reduce((s, x) => s + x.dungLuong, 0));
    expect(tepPb()).toEqual([`${a}.json`, `${c}.json`].sort());
    expect(mucLuc()).toEqual([c, a]);
    expect((await dsPhienBan(GOC, MUC)).ds.map((x) => x.id)).toEqual([c, a]);
    expect(fs.readFileSync(path.join(GOC, MUC, TEP_DU_AN), 'utf8')).toBe('{"giu":1}');
  });

  it('xoá hết ⇒ gỡ cả mục lục + thư mục .phien-ban; mục chưa từng có bản ⇒ không tạo gì', async () => {
    const ids = await ba();
    const r = await xoaPhienBan(GOC, MUC, { tatCa: true });
    expect(r.ok).toBe(true);
    expect([...r.daXoa].sort()).toEqual([...ids].sort());
    expect(r.ds).toEqual([]);
    expect(fs.existsSync(tmPb())).toBe(false);
    expect((await dsPhienBan(GOC, MUC)).ds).toEqual([]);
    expect(await xoaPhienBan(GOC, MUC, { tatCa: true })).toMatchObject({ ok: true, daXoa: [], ds: [] });
    expect(fs.existsSync(tmPb())).toBe(false);
    // Lưu lại sau khi xoá hết vẫn chạy bình thường.
    expect((await luuPhienBan(GOC, MUC, { truoc: truoc(), sau: sauSo(9) })).meta).toBeTruthy();
    expect(tepPb()).toHaveLength(1);
  });

  it('xoá bản không tồn tại / mã sai ⇒ một câu tiếng Việt, mục lục vẫn đúng; mã lạ không thoát khỏi thư mục', async () => {
    const [a, b, c] = await ba();
    fs.rmSync(path.join(tmPb(), `${b}.json`)); // tệp mất ngoài app — mục lục cũ còn ghi b
    const r = await xoaPhienBan(GOC, MUC, { id: b });
    expect(r.ok).toBe(false);
    expect(r.loi).toMatch(/không còn trên đĩa/);
    expect(r.ds.map((x) => x.id)).toEqual([c, a]);
    expect(mucLuc()).toEqual([c, a]); // mục lục được sửa lại, không còn b
    expect((await xoaPhienBan(GOC, MUC, { id: 'pb-20000101-000000-zz' })).loi).toMatch(/không còn/);
    for (const x of [{ id: '../du-an' }, { id: `${a}/../../x` }, {}, null, { tatCa: 'true' }]) {
      expect(await xoaPhienBan(GOC, MUC, x)).toMatchObject({ ok: false, loi: 'Mã phiên bản không hợp lệ.' });
    }
    expect((await xoaPhienBan(GOC, '../ngoai', { tatCa: true })).ok).toBe(false);
    expect(tepPb()).toHaveLength(2);
    // Bản CUỐI mất ngoài app (thử thật 16/12): mục lục cũ không được nằm lại trên đĩa.
    fs.rmSync(path.join(tmPb(), `${a}.json`)); fs.rmSync(path.join(tmPb(), `${c}.json`));
    expect((await xoaPhienBan(GOC, MUC, { id: c })).loi).toMatch(/không còn trên đĩa/);
    expect(fs.existsSync(tmPb())).toBe(false);
  });

  it('mục lục hỏng ⇒ xoá vẫn đúng, mục lục ghi lại hợp lệ từ các tệp còn', async () => {
    const [a, b, c] = await ba();
    fs.writeFileSync(path.join(tmPb(), TEP_MUC_LUC), '{hỏng');
    const r = await xoaPhienBan(GOC, MUC, { id: a });
    expect(r.ok).toBe(true);
    expect(mucLuc()).toEqual([c, b]);
    fs.writeFileSync(path.join(tmPb(), TEP_MUC_LUC), '[{"id": 5}]');
    expect((await xoaPhienBan(GOC, MUC, { tatCa: true })).daXoa.sort()).toEqual([b, c].sort());
    expect(fs.existsSync(tmPb())).toBe(false);
  });

  it('lỗi IO (thư mục chỉ đọc) ⇒ báo một câu, bản vẫn còn trong mục lục', async () => {
    if (process.getuid?.() === 0) return; // root bỏ qua quyền
    const [a, b, c] = await ba();
    fs.chmodSync(tmPb(), 0o500);
    try {
      const r = await xoaPhienBan(GOC, MUC, { id: b });
      expect(r.ok).toBe(false);
      expect(r.loi).toMatch(/^Không xoá được phiên bản này \(/);
      expect(r.ds.map((x) => x.id)).toEqual([c, b, a]);
      const t = await xoaPhienBan(GOC, MUC, { tatCa: true });
      expect(t.loi).toMatch(/^Đã xoá 0\/3 phiên bản; 3 tệp không xoá được/);
      expect(t.ds).toHaveLength(3);
    } finally { fs.chmodSync(tmPb(), 0o755); }
    expect(mucLuc()).toEqual([c, b, a]);
  });

  it('xoá song song với lưu bản mới ⇒ xếp hàng theo thứ tự gọi, mục lục khớp đúng các tệp', async () => {
    const [a, b] = await ba();
    const [l1, x1, l2, x2] = await Promise.all([
      luuPhienBan(GOC, MUC, { cau: 'mới 1', truoc: truoc(), sau: sauSo(11), luc: 5_000_000 }),
      xoaPhienBan(GOC, MUC, { id: a }),
      luuPhienBan(GOC, MUC, { cau: 'mới 2', truoc: truoc(), sau: sauSo(12), luc: 6_000_000 }),
      xoaPhienBan(GOC, MUC, { id: b }),
    ]);
    expect([x1.ok, x2.ok]).toEqual([true, true]);
    const ds = (await dsPhienBan(GOC, MUC)).ds;
    expect(ds.map((x) => x.cau)).toEqual(['mới 2', 'mới 1', 'L2']);
    expect(ds.map((x) => x.id)).toContain(l1.meta!.id);
    expect(ds[0].id).toBe(l2.meta!.id);
    expect(mucLuc()).toEqual(ds.map((x) => x.id));
    expect(tepPb()).toEqual(ds.map((x) => `${x.id}.json`).sort());
    // Xoá hết chen giữa hai lượt lưu: chỉ bản lưu SAU lệnh xoá còn lại.
    const [, , sau] = await Promise.all([
      luuPhienBan(GOC, MUC, { truoc: truoc(), sau: sauSo(21) }),
      xoaPhienBan(GOC, MUC, { tatCa: true }),
      luuPhienBan(GOC, MUC, { cau: 'sau xoá', truoc: truoc(), sau: sauSo(22) }),
    ]);
    expect(mucLuc()).toEqual([sau.meta!.id]);
    expect(tepPb()).toEqual([`${sau.meta!.id}.json`]);
  });
});
