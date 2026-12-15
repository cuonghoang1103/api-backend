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

describe('PBTAY — phiên bản sửa tay trên đĩa', () => {
  const tepPbTay = () => fs.readdirSync(tmPb()).filter((t) => t.startsWith('pb-')).sort();

  it('nguồn sua-tay / tu-luu được lưu đúng; sửa tay có nhãn lưu cả khi không đổi, không nhãn thì bỏ qua bản trùng', async () => {
    const a = await luuPhienBan(GOC, MUC, { cau: 'Bản gửi duyệt', nguon: 'sua-tay', soLenh: 3, truoc: truoc(), sau: sauSo(1), luc: 1_000_000 });
    expect(a.meta).toMatchObject({ nguon: 'sua-tay', cau: 'Bản gửi duyệt', soLenh: 3 });
    const giong = await luuPhienBan(GOC, MUC, { cau: 'Dấu trang', nguon: 'sua-tay', choPhepGiong: true, truoc: sauSo(1), sau: sauSo(1), luc: 2_000_000 });
    expect(giong.meta?.nguon).toBe('sua-tay');
    const khongNhan = await luuPhienBan(GOC, MUC, { nguon: 'sua-tay', truoc: sauSo(1), sau: sauSo(1), luc: 3_000_000 });
    expect(khongNhan).toMatchObject({ ok: true, boQua: 'Không có thay đổi từ phiên bản gần nhất.' });
    // choPhepGiong chỉ có nghĩa với sua-tay: lượt AI / tự lưu không đổi vẫn bị bỏ qua
    expect((await luuPhienBan(GOC, MUC, { nguon: 'tu-luu', choPhepGiong: true, truoc: sauSo(1), sau: sauSo(1) })).boQua).toBeTruthy();
    expect((await luuPhienBan(GOC, MUC, { nguon: 'ai', choPhepGiong: true, truoc: sauSo(1), sau: sauSo(1) })).boQua).toBeTruthy();
    expect((await dsPhienBan(GOC, MUC)).ds.map((x) => x.nguon)).toEqual(['sua-tay', 'sua-tay']);
  });

  it('tự lưu kèm `thay` = bản tự lưu mới nhất ⇒ gỡ bản đó (cả tệp); bản AI chen vào / bản lưu tay ⇒ không gỡ', async () => {
    const t1 = await luuPhienBan(GOC, MUC, { nguon: 'tu-luu', soLenh: 5, truoc: truoc(), sau: sauSo(1), luc: 1_000_000 });
    const t2 = await luuPhienBan(GOC, MUC, { nguon: 'tu-luu', soLenh: 9, truoc: truoc(), sau: sauSo(2), luc: 2_000_000, thay: t1.meta!.id });
    expect(t2.daThay).toBe(t1.meta!.id);
    expect(tepPbTay()).toEqual([`${t2.meta!.id}.json`]);
    expect((await dsPhienBan(GOC, MUC)).ds.map((x) => [x.id, x.soLenh])).toEqual([[t2.meta!.id, 9]]);
    // lượt AI chen vào ⇒ bản tự lưu kế tiếp (dù có `thay`) thêm mới
    const ai = await luuPhienBan(GOC, MUC, { cau: 'Thêm hook', nguon: 'ai', truoc: sauSo(2), sau: sauSo(3), luc: 3_000_000 });
    const t3 = await luuPhienBan(GOC, MUC, { nguon: 'tu-luu', soLenh: 5, truoc: sauSo(3), sau: sauSo(4), luc: 4_000_000, thay: t2.meta!.id });
    expect(t3.daThay).toBeUndefined();
    expect((await dsPhienBan(GOC, MUC)).ds.map((x) => x.id)).toEqual([t3.meta!.id, ai.meta!.id, t2.meta!.id]);
    // `thay` trỏ bản lưu tay ⇒ không bao giờ gỡ; nguồn khác tu-luu kèm `thay` ⇒ bỏ qua `thay`
    const tay = await luuPhienBan(GOC, MUC, { nguon: 'sua-tay', cau: 'Giữ', truoc: sauSo(4), sau: sauSo(5), luc: 5_000_000 });
    const t4 = await luuPhienBan(GOC, MUC, { nguon: 'tu-luu', truoc: sauSo(5), sau: sauSo(6), luc: 6_000_000, thay: tay.meta!.id });
    const ai2 = await luuPhienBan(GOC, MUC, { nguon: 'ai', truoc: sauSo(6), sau: sauSo(7), luc: 7_000_000, thay: t4.meta!.id } as never);
    expect(t4.daThay).toBeUndefined();
    expect(ai2.daThay).toBeUndefined();
    expect((await dsPhienBan(GOC, MUC)).ds).toHaveLength(6);
  });

  it('PBMCP: chuỗi Claude Code ngoài (mcp-ngoai) kèm `thay` = bản mcp-ngoai mới nhất ⇒ thay; tự lưu chen vào ⇒ thêm mới', async () => {
    const m1 = await luuPhienBan(GOC, MUC, { nguon: 'mcp-ngoai', cau: 'Claude Code ngoài app: thuc_hien_lenh', soLenh: 1, soBuoc: 1, truoc: truoc(), sau: sauSo(1), luc: 1_000_000 });
    const m2 = await luuPhienBan(GOC, MUC, { nguon: 'mcp-ngoai', cau: 'Claude Code ngoài app: thuc_hien_lenh, them_tu_kho', soLenh: 3, soBuoc: 2, truoc: truoc(), sau: sauSo(2), luc: 2_000_000, thay: m1.meta!.id });
    expect(m2.daThay).toBe(m1.meta!.id);
    const ds = (await dsPhienBan(GOC, MUC)).ds;
    expect(ds.map((x) => [x.id, x.nguon, x.soLenh])).toEqual([[m2.meta!.id, 'mcp-ngoai', 3]]);
    expect((await docPhienBan(GOC, MUC, m2.meta!.id))?.truoc.lop).toEqual([]);
    // tự lưu xen vào ⇒ không thay; tự lưu không bao giờ thay bản mcp-ngoai
    const t = await luuPhienBan(GOC, MUC, { nguon: 'tu-luu', truoc: sauSo(2), sau: sauSo(3), luc: 3_000_000, thay: m2.meta!.id });
    expect(t.daThay).toBeUndefined();
    const m3 = await luuPhienBan(GOC, MUC, { nguon: 'mcp-ngoai', truoc: sauSo(3), sau: sauSo(4), luc: 4_000_000, thay: m2.meta!.id });
    expect(m3.daThay).toBeUndefined();
    expect((await dsPhienBan(GOC, MUC)).ds).toHaveLength(3);
  });

  it('trần 30 áp chung mọi nguồn: 20 bản AI + 15 bản lưu tay ⇒ còn 30, xoá 5 bản cũ nhất (bất kể loại)', async () => {
    const t0 = 1_000_000;
    for (let i = 0; i < 35; i++) {
      await luuPhienBan(GOC, MUC, { cau: `B${i}`, nguon: i < 20 ? 'ai' : 'sua-tay', truoc: truoc(), sau: sauSo(i), luc: t0 + i * 1000 });
    }
    const { ds } = await dsPhienBan(GOC, MUC);
    expect(ds).toHaveLength(30);
    expect(ds[0].cau).toBe('B34');
    expect(ds.at(-1)!.cau).toBe('B5');
    expect(ds.filter((x) => x.nguon === 'sua-tay')).toHaveLength(15);
    expect(tepPbTay()).toHaveLength(30);
  });

  it('mục lục L4b cũ (không có nguồn sửa tay) vẫn đọc được; bản tự lưu đầu tiên chèn bình thường', async () => {
    const a = await luuPhienBan(GOC, MUC, { cau: 'A', truoc: truoc(), sau: sauSo(1), luc: 1_000_000 });
    // giả lập mục lục do bản app trước ghi: thiếu trường nguon
    const ml = JSON.parse(fs.readFileSync(path.join(tmPb(), TEP_MUC_LUC), 'utf8')) as Array<Record<string, unknown>>;
    delete ml[0].nguon;
    fs.writeFileSync(path.join(tmPb(), TEP_MUC_LUC), JSON.stringify(ml));
    expect((await dsPhienBan(GOC, MUC)).ds[0]).toMatchObject({ id: a.meta!.id, nguon: 'ai' });
    const t = await luuPhienBan(GOC, MUC, { nguon: 'tu-luu', truoc: sauSo(1), sau: sauSo(2), luc: 2_000_000, thay: a.meta!.id });
    expect(t.daThay).toBeUndefined(); // bản cũ là lượt AI ⇒ không bị thay
    expect((await dsPhienBan(GOC, MUC)).ds.map((x) => x.nguon)).toEqual(['tu-luu', 'ai']);
  });

  it('đầu–cuối với bộ theo dõi renderer: 6 sửa tay + nghỉ ⇒ 1 bản; thêm 6 ⇒ vẫn 1 bản; lượt AI rồi sửa tiếp ⇒ bản mới', async () => {
    const { TheoDoiSuaTay, NGHI_TU_LUU_MS } = await import('../renderer/dung/phienBanTay');
    vi.useFakeTimers();
    try {
      let d = truoc();
      const td = new TheoDoiSuaTay({ duAn: () => d, luu: (v) => luuPhienBan(GOC, MUC, v) });
      td.datGoc(d);
      const sua = (i: number) => { d = apDung(d, { loai: 'themChu', noiDung: `Tay ${i}`, batDau: 0, ketThuc: 1 }).duAn; td.ghiLenh(null, i * 1000); };
      const cho = async () => { await vi.advanceTimersByTimeAsync(NGHI_TU_LUU_MS + 10); await vi.waitFor(() => expect(td.trangThai().dangLuu).toBe(false)); };
      for (let i = 0; i < 6; i++) sua(i);
      await cho();
      let ds = (await dsPhienBan(GOC, MUC)).ds;
      expect(ds.map((x) => [x.nguon, x.soLenh])).toEqual([['tu-luu', 6]]);
      for (let i = 6; i < 12; i++) sua(i);
      await cho();
      ds = (await dsPhienBan(GOC, MUC)).ds;
      expect(ds.map((x) => [x.nguon, x.soLenh])).toEqual([['tu-luu', 12]]);
      const pb = await docPhienBan(GOC, MUC, ds[0].id);
      expect(pb?.truoc.lop).toHaveLength(0); // So sánh thấy trọn chuỗi sửa tay
      expect(pb?.sau.lop).toHaveLength(12);
      // lượt AI lưu bản của nó
      const truocLuot = d;
      d = apDung(d, { loai: 'themChu', noiDung: 'AI', batDau: 0, ketThuc: 1 }).duAn;
      td.ghiLenh('luot:ai-1', 99_000);
      await luuPhienBan(GOC, MUC, { cau: 'Thêm chữ AI', nguon: 'ai', truoc: truocLuot, sau: d, luc: Date.now() + 1 });
      td.daCoPhienBan(d);
      for (let i = 20; i < 25; i++) sua(i);
      await cho();
      ds = (await dsPhienBan(GOC, MUC)).ds;
      expect(ds.map((x) => x.nguon)).toEqual(['tu-luu', 'ai', 'tu-luu']);
    } finally { vi.useRealTimers(); }
  });
});
