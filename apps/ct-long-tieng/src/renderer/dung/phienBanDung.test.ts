/**
 * L4b — phần renderer: đếm lệnh theo lượt, lưu bản khi lượt xong, giây so sánh, Quay về = một lệnh ⌘Z được, AI không
 * tự quay về (thuc_hien_lenh từ chối, danh_sach_lenh ẩn), thao_tac {hanhDong: "phien_ban"} chỉ đọc.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { duAnMoi, type DuAn } from '../../shared/duAn';
import { apDung, hoanTac, lamLai, lichSuMoi, thucHienLenh, TIEN_TO_LUOT, type LichSu, type Lenh } from '../../shared/lenh';
import { tomTatKhacBiet, type PhienBan } from '../../shared/phienBan';
import fs from 'node:fs';
import path from 'node:path';
import { boDemLuot, boPhienBanDaXoa, cauXacNhanXoa, demLenhLuot, giaySoSanh, khoaQuayVe, lenhQuayVe, luuPhienBanLuot, soLenhLuot, xoaPhienBanUi } from './phienBanDung';
import { xuLyCongCuTroLy, type NguCanhTroLy } from './troLyCongCu';

const goc = (): DuAn => ({ ...duAnMoi(), chuoi: [{ id: 'c1', nguon: '', a: 0, b: 30, amLuong: 1, tat: false }] } as never);
const PB_ID = 'pb-20261216-140501-abcd';

function pbCua(truoc: DuAn, sau: DuAn): PhienBan {
  return { id: PB_ID, luc: Date.now(), cau: 'Thêm hook', nguon: 'ai', soLenh: 1, soBuoc: 3, tomTat: tomTatKhacBiet(truoc, sau), dungLuong: 100, truoc, sau };
}

let goi: Array<[string, unknown[]]> = [];
let kho: PhienBan[] = [];
let xoaGia: (m: unknown) => unknown = () => ({ ok: true, daXoa: [], ds: [], tongDungLuong: 0 });
beforeEach(() => {
  goi = []; kho = []; xoaGia = () => ({ ok: true, daXoa: [], ds: [], tongDungLuong: 0 });
  (globalThis as unknown as { window: unknown }).window = {
    ctlt: {
      phienBanLuu: async (muc: string, b: unknown) => { goi.push(['luu', [muc, b]]); return { ok: true, meta: { id: PB_ID } }; },
      phienBanDs: async () => ({ ds: kho.map(({ truoc: _t, sau: _s, ...m }) => m), tran: { so: 30, dungLuong: 1 }, tongDungLuong: 100 }),
      phienBanDoc: async (_m: string, id: string) => kho.find((x) => x.id === id) ?? null,
      phienBanXoa: async (muc: string, m: unknown) => { goi.push(['xoa', [muc, m]]); return xoaGia(m); },
    },
  };
});

function nguCanh(d = goc()) {
  let ls: LichSu = lichSuMoi(d);
  const n: NguCanhTroLy = {
    mucId: 'muc-thu',
    get duAn() { return ls.hienTai; },
    thucHien: (l: Lenh, gop?: string | null) => { const r = thucHienLenh(ls, l, 30, gop ?? null, Date.now()); ls = r.ls; return r.kq; },
    cauVi: [], kho: [], t: 0, tenNguon: () => 'Video chính',
  };
  return { n, ls: () => ls, datLs: (x: LichSu) => { ls = x; } };
}

describe('đếm lệnh + lưu bản', () => {
  it('chỉ đếm khoá lượt; lưu bản mang số lệnh rồi xoá bộ đếm', async () => {
    const k = `${TIEN_TO_LUOT}ai-1`;
    demLenhLuot(k); demLenhLuot(k); demLenhLuot('keo-lop'); demLenhLuot(null);
    expect(soLenhLuot(k)).toBe(2);
    expect(soLenhLuot('keo-lop')).toBe(0);
    const t = goc();
    const s = apDung(t, { loai: 'themChu', noiDung: 'A', batDau: 0, ketThuc: 2 }).duAn;
    const m = await luuPhienBanLuot('muc-thu', { khoa: k, cau: 'Thêm A', nguon: 'ai', soBuoc: 3, truoc: t, sau: s });
    expect(m?.id).toBe(PB_ID);
    expect(goi[0][1][1]).toMatchObject({ cau: 'Thêm A', soLenh: 2, soBuoc: 3, truoc: t, sau: s });
    expect(soLenhLuot(k)).toBe(0);
    boDemLuot(k);
  });
  it('lượt không đổi dự án ⇒ không gọi máy', async () => {
    const t = goc();
    expect(await luuPhienBanLuot('m', { khoa: 'luot:x', cau: '', nguon: 'ai', soBuoc: 0, truoc: t, sau: t })).toBeNull();
    expect(await luuPhienBanLuot('m', { khoa: 'luot:x', cau: '', nguon: 'ai', soBuoc: 0, truoc: undefined, sau: t })).toBeNull();
    expect(goi).toHaveLength(0);
  });
});

describe('so sánh trước / sau', () => {
  it('giây so sánh: giữa lớp ngắn vừa thêm; đổi toàn bài ⇒ 1/3 bản dựng', () => {
    const t = goc();
    expect(giaySoSanh(t, apDung(t, { loai: 'themChu', noiDung: 'A', batDau: 4, ketThuc: 6 }).duAn)).toEqual({ t: 5, toanBai: false });
    expect(giaySoSanh(t, apDung(t, { loai: 'datMau', thayDoi: { hat: 0.4 } }).duAn)).toEqual({ t: 10, toanBai: true });
    // Vùng ngoài bản trước (bản sau dài hơn) vẫn kẹp trong độ dài.
    const ngan = apDung(t, { loai: 'catBoDoan', a: 10, b: 30 }).duAn;
    expect(giaySoSanh(ngan, t).t).toBeLessThan(10);
  });
});

describe('quay về phiên bản', () => {
  it('MỘT lệnh: thay cả dự án, ⌘Z trở lại đúng trạng thái trước, ⇧⌘Z làm lại; không đụng lịch sử cũ', () => {
    const t = goc();
    const sauLuot = apDung(t, { loai: 'themChu', noiDung: 'HOOK', batDau: 0, ketThuc: 3 }).duAn;
    // Sau lượt người dùng còn sửa tiếp: xoá chữ, thêm chữ khác.
    let ls = lichSuMoi(sauLuot);
    ls = thucHienLenh(ls, { loai: 'xoaLop', id: sauLuot.lop[0].id }, 30, null, 1).ls;
    ls = thucHienLenh(ls, { loai: 'themChu', noiDung: 'khác', batDau: 9, ketThuc: 10 }, 30, null, 5000).ls;
    const hienTai = ls.hienTai;
    const r = thucHienLenh(ls, lenhQuayVe(pbCua(t, sauLuot)), 30, khoaQuayVe(PB_ID), 9000);
    expect(r.kq.loi).toBeUndefined();
    expect(r.ls.hienTai.lop.map((l) => (l as { noiDung?: string }).noiDung)).toEqual(['HOOK']);
    expect(r.ls.truoc).toHaveLength(ls.truoc.length + 1);
    const lui = hoanTac(r.ls);
    expect(lui.hienTai).toBe(hienTai);
    expect(lamLai(lui).hienTai.lop.map((l) => (l as { noiDung?: string }).noiDung)).toEqual(['HOOK']);
  });
  it('dữ liệu hỏng ⇒ lỗi, dự án giữ nguyên', () => {
    const t = goc();
    expect(apDung(t, { loai: 'quayVePhienBan', duAn: null }).loi).toBeTruthy();
    expect(apDung(t, { loai: 'quayVePhienBan', duAn: { lop: 'x' } }).duAn).toBe(t);
  });
  it('AI không tự quay về: thuc_hien_lenh từ chối, danh_sach_lenh không liệt kê', async () => {
    const { n, ls } = nguCanh();
    const r = await xuLyCongCuTroLy('thuc_hien_lenh', { lenh: { loai: 'quayVePhienBan', duAn: { ...goc(), lop: [] } } }, n);
    expect((r.ketQua as Array<{ loi?: string }>)[0].loi).toMatch(/chỉ người dùng/);
    expect(ls().truoc).toHaveLength(0);
    expect(Object.keys((await xuLyCongCuTroLy('danh_sach_lenh', {}, n)).ketQua as object)).not.toContain('quayVePhienBan');
  });
});

describe('MCP thao_tac {hanhDong: "phien_ban"} — chỉ đọc', () => {
  it('không có bản ⇒ ds rỗng + hướng dẫn; có bản ⇒ danh sách + so sánh một bản + so với hiện tại', async () => {
    const { n, ls } = nguCanh();
    const r0 = (await xuLyCongCuTroLy('thao_tac', { hanhDong: 'phien_ban' }, n)).ketQua as { tong: number; ghiChu: string };
    expect(r0.tong).toBe(0);
    expect(r0.ghiChu).toMatch(/Chưa có phiên bản/);
    const t = goc();
    const s = apDung(t, { loai: 'themChu', noiDung: 'HOOK', batDau: 2, ketThuc: 4 }).duAn;
    kho = [pbCua(t, s)];
    const r1 = (await xuLyCongCuTroLy('thao_tac', { hanhDong: 'phien_ban' }, n)).ketQua as { ds: Array<{ id: string; tomTat: string }>; ghiChu: string };
    expect(r1.ds).toMatchObject([{ id: PB_ID, tomTat: '1 lệnh · Lớp phủ: +1 thêm' }]);
    expect(r1.ghiChu).toMatch(/chỉ người dùng bấm/);
    const r2 = (await xuLyCongCuTroLy('thao_tac', { hanhDong: 'phien_ban', id: PB_ID }, n)).ketQua as Record<string, unknown>;
    expect(r2).toMatchObject({ id: PB_ID, khacBiet: ['Lớp phủ: +1 thêm'], vungSua: { a: 2, b: 4, toanBai: false }, giayXem: 3 });
    expect(r2.soVoiHienTai).toEqual(['Lớp phủ: 1 xoá']); // dự án hiện tại chưa có chữ HOOK
    expect((await xuLyCongCuTroLy('thao_tac', { hanhDong: 'phien_ban', id: 'pb-20000101-000000-x' }, n)).loi).toMatch(/Không có phiên bản/);
    expect(ls().truoc).toHaveLength(0); // chỉ đọc
  });
});

describe('PBTAY — AI thấy loại bản sửa tay, vẫn chỉ đọc', () => {
  it('danh sách + chi tiết có `loai` (Lượt AI / Sửa tay / Tự lưu); ghi chú bản rỗng nói về sửa tay', async () => {
    const { n, ls } = nguCanh();
    const r0 = (await xuLyCongCuTroLy('thao_tac', { hanhDong: 'phien_ban' }, n)).ketQua as { ghiChu: string };
    expect(r0.ghiChu).toMatch(/sửa tay/);
    const t = goc();
    const s = apDung(t, { loai: 'themChu', noiDung: 'TAY', batDau: 1, ketThuc: 2 }).duAn;
    kho = [
      { ...pbCua(t, s), id: 'pb-20261216-150000-tay', nguon: 'sua-tay', cau: 'Bản gửi duyệt', luc: 3 },
      { ...pbCua(t, s), id: 'pb-20261216-140000-tu', nguon: 'tu-luu', cau: '', luc: 2 },
      { ...pbCua(t, s), luc: 1 },
    ];
    const r1 = (await xuLyCongCuTroLy('thao_tac', { hanhDong: 'phien_ban' }, n)).ketQua as { ds: Array<{ loai: string; nguon: string }> };
    expect(r1.ds.map((x) => [x.loai, x.nguon])).toEqual([['Sửa tay', 'sua-tay'], ['Tự lưu', 'tu-luu'], ['Lượt AI', 'ai']]);
    const r2 = (await xuLyCongCuTroLy('thao_tac', { hanhDong: 'phien_ban', id: 'pb-20261216-140000-tu' }, n)).ketQua as Record<string, unknown>;
    expect(r2).toMatchObject({ loai: 'Tự lưu', nguon: 'tu-luu' });
    expect(goi.filter(([k]) => k === 'luu')).toHaveLength(0); // AI không lưu được phiên bản
    expect(ls().truoc).toHaveLength(0);
  });
});

describe('xoá phiên bản — chỉ nút người dùng', () => {
  const meta = (id: string, luc: number) => { const { truoc: _t, sau: _s, ...m } = { ...pbCua(goc(), goc()), id, luc }; return m; };
  const A = 'pb-20261216-140501-aaa', B = 'pb-20261216-140601-bbb';

  it('câu xác nhận nói rõ: dự án không đổi, không hoàn tác được', () => {
    const luc = new Date(2026, 11, 16, 14, 5).getTime();
    expect(cauXacNhanXoa({ id: A, luc }, luc)).toBe('Xoá phiên bản 14:05? Bản dựng hiện tại không đổi; không hoàn tác được.');
    expect(cauXacNhanXoa({ tatCa: true, so: 3 })).toMatch(/^Xoá cả 3 phiên bản của video này\?.*không hoàn tác được\.$/);
  });

  it('xoá một / xoá hết: gọi máy đúng tham số, câu báo, ds mới', async () => {
    xoaGia = () => ({ ok: true, daXoa: [A], ds: [meta(B, 2)], tongDungLuong: 100 });
    const r1 = await xoaPhienBanUi('muc-thu', { id: A, luc: Date.now() });
    expect(goi.at(-1)).toEqual(['xoa', ['muc-thu', { id: A }]]);
    expect(r1).toMatchObject({ ok: true, daXoa: [A], bao: expect.stringMatching(/^Đã xoá phiên bản \d\d:\d\d\.$/) });
    expect(r1.ds?.map((x) => x.id)).toEqual([B]);
    xoaGia = () => ({ ok: true, daXoa: [A, B], ds: [], tongDungLuong: 0 });
    const r2 = await xoaPhienBanUi('muc-thu', { tatCa: true, so: 2 });
    expect(goi.at(-1)).toEqual(['xoa', ['muc-thu', { tatCa: true }]]);
    expect(r2).toMatchObject({ ok: true, bao: 'Đã xoá 2 phiên bản.', ds: [] });
  });

  it('bản không tồn tại / lỗi IPC ⇒ một câu tiếng Việt, không ném', async () => {
    xoaGia = () => ({ ok: false, loi: 'Phiên bản này không còn trên đĩa (đã bị xoá trước đó) — danh sách đã cập nhật.', daXoa: [], ds: [meta(B, 2)], tongDungLuong: 1 });
    const r = await xoaPhienBanUi('m', { id: A, luc: 0 });
    expect(r).toMatchObject({ ok: false, bao: expect.stringMatching(/không còn trên đĩa/) });
    expect(r.ds).toHaveLength(1);
    xoaGia = () => { throw new Error('mất kênh'); };
    (globalThis as unknown as { window: { ctlt: Record<string, unknown> } }).window.ctlt.phienBanXoa = async () => { throw new Error('mất kênh'); };
    expect(await xoaPhienBanUi('m', { tatCa: true, so: 1 })).toEqual({ ok: false, bao: 'Không xoá được: mất kênh', daXoa: [], ds: null });
  });

  it('gỡ mã phiên bản đã xoá khỏi lượt chat (nút So sánh biến mất); không đổi ⇒ giữ nguyên đối tượng', () => {
    const luot: Record<string, { id: string; phienBan?: string }> = { l1: { id: 'l1', phienBan: A }, l2: { id: 'l2', phienBan: B }, l3: { id: 'l3' } };
    const r = boPhienBanDaXoa(luot, [A], null)!;
    expect(r.l1).toEqual({ id: 'l1' });
    expect(r.l2).toBe(luot.l2);
    expect(boPhienBanDaXoa(luot, [], [meta(A, 1), meta(B, 2)])).toBe(luot);
    expect(boPhienBanDaXoa(luot, [], [])).toEqual({ l1: { id: 'l1' }, l2: { id: 'l2' }, l3: { id: 'l3' } }); // xoá hết
    expect(boPhienBanDaXoa(undefined, [A], null)).toBeUndefined();
  });

  it('AI KHÔNG xoá được phiên bản: thao_tac từ chối mọi kiểu xoá, không lệnh nào trong lớp lệnh, không chạm phienBanXoa', async () => {
    const { n, ls } = nguCanh();
    kho = [pbCua(goc(), apDung(goc(), { loai: 'themChu', noiDung: 'X', batDau: 0, ketThuc: 1 }).duAn)];
    for (const o of [
      { hanhDong: 'phien_ban', id: PB_ID, xoa: true }, { hanhDong: 'phien_ban', xoaTatCa: true }, { hanhDong: 'phien_ban', tatCa: true },
      { hanhDong: 'xoa_phien_ban', id: PB_ID }, { hanhDong: 'delete_version', id: PB_ID },
    ]) {
      expect((await xuLyCongCuTroLy('thao_tac', o, n)).loi).toMatch(/CHỈ người dùng bấm/);
    }
    for (const loai of ['xoaPhienBan', 'xoaTatCaPhienBan']) {
      const r = await xuLyCongCuTroLy('thuc_hien_lenh', { lenh: { loai, id: PB_ID } }, n);
      expect(JSON.stringify(r)).toMatch(/loi/i);
    }
    expect(Object.keys((await xuLyCongCuTroLy('danh_sach_lenh', {}, n)).ketQua as object).filter((k) => /phienban/i.test(k))).not.toContain('xoaPhienBan');
    expect(goi.filter(([k]) => k === 'xoa')).toHaveLength(0);
    expect(ls().truoc).toHaveLength(0);
    // Schema MCP: enum hanhDong không có hành động xoá phiên bản, mô tả nói rõ chỉ người dùng.
    const sch = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../../resources/mcp/cong-cu/thao-tac.json'), 'utf8')) as Array<{ name: string; description: string; inputSchema: { properties: { hanhDong: { enum: string[] } } } }>;
    const tt = sch.find((x) => x.name === 'thao_tac')!;
    expect(tt.inputSchema.properties.hanhDong.enum.filter((x) => /xoa|delete/.test(x))).toEqual([]);
    expect(tt.description).toMatch(/không xoá được phiên bản/);
    // Không công cụ MCP nào trỏ tới phienBanXoa (renderer cầu Trợ lý không có đường gọi).
    const nguonCongCu = fs.readdirSync(path.resolve(__dirname, 'congCu')).filter((t) => t.endsWith('.ts') && !t.endsWith('.test.ts'))
      .map((t) => fs.readFileSync(path.resolve(__dirname, 'congCu', t), 'utf8')).join('\n') + fs.readFileSync(path.resolve(__dirname, 'troLyCongCu.ts'), 'utf8');
    expect(nguonCongCu).not.toMatch(/phienBanXoa/);
  });
});
