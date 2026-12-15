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
import { docPhienBan, dsPhienBan, luuPhienBan } from './phienBan';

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
