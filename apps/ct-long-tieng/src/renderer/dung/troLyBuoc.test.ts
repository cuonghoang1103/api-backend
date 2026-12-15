import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { duAnMoi, type DuAn } from '../../shared/duAn';
import { ghiLichSu, hoanTac, lamLai, lichSuMoi, TIEN_TO_LUOT, type LichSu } from '../../shared/lenh';
import {
  CAU_BUOC, CHIP_CO_DINH, buocCongThuc, cauBuoc, cauDaXong, chipTheoNguCanh, chuTienDo, ketThucLuot, kiemHoanTacLuot, loiBuocLuot,
  luotMoi, nguCanhChip, nhanBuoc, tenGon, themBuocLuot, tienDoLuot, vungThayDoi, xongBuocLuot,
} from './troLyBuoc';

const MCP = path.resolve(__dirname, '../../../resources/mcp');

/** Mọi công cụ MCP của app: danh sách lõi trong tro-ly-mcp.cjs + resources/mcp/cong-cu/*.json. */
function tenCongCuMcp(): string[] {
  const loi = [...fs.readFileSync(path.join(MCP, 'tro-ly-mcp.cjs'), 'utf8').matchAll(/name: '([a-z_0-9]+)'/g)].map((m) => m[1]).filter((x) => x !== 'ctlt');
  const nhom = fs.readdirSync(path.join(MCP, 'cong-cu')).filter((f) => f.endsWith('.json'))
    .flatMap((f) => (JSON.parse(fs.readFileSync(path.join(MCP, 'cong-cu', f), 'utf8')) as Array<{ name: string }>).map((x) => x.name));
  return [...new Set([...loi, ...nhom])];
}

describe('bảng tên bước (CAU_BUOC)', () => {
  it('mọi công cụ MCP đều có câu tiếng Việt — thêm công cụ mới thì thêm MỘT dòng vào CAU_BUOC', () => {
    const ds = tenCongCuMcp();
    expect(ds.length).toBeGreaterThan(60);
    expect(ds.filter((t) => !CAU_BUOC[t])).toEqual([]);
  });
  it('câu bắt đầu bằng "Đang", ngắn, không emoji', () => {
    for (const [k, v] of Object.entries(CAU_BUOC)) {
      expect(v, k).toMatch(/^Đang /);
      expect(v.split(/\s+/).length, k).toBeLessThanOrEqual(8);
      expect(v, k).not.toMatch(/\p{Extended_Pictographic}/u);
    }
  });
  it('ví dụ theo yêu cầu', () => {
    expect(cauBuoc('mcp__ctlt__cat_khoang_lang').chu).toBe('Đang cắt đoạn lặng');
    expect(cauBuoc('tao_phu_de').chu).toBe('Đang thêm phụ đề');
  });
  it('bước xong bỏ chữ "Đang"; câu không có "Đang" giữ nguyên', () => {
    expect(cauDaXong('Đang cắt đoạn lặng')).toBe('Cắt đoạn lặng');
    expect(cauDaXong('cong cu moi')).toBe('Cong cu moi');
    expect(cauDaXong('Đang ')).toBe('Đang ');
  });
  it('thiếu tên ⇒ tên gọn, không vỡ', () => {
    expect(cauBuoc('mcp__ctlt__cong_cu_moi_toanh').chu).toBe('cong cu moi toanh');
    expect(cauBuoc('mcp__khac__lam_gi').chu).toBe('lam gi');
    expect(cauBuoc('').chu).toBe('bước');
    expect(tenGon('___')).toBe('bước');
  });
  it('thuc_hien_lenh: một lệnh quen ⇒ câu riêng; nhiều lệnh ⇒ đếm; input hỏng không ném', () => {
    expect(cauBuoc('mcp__ctlt__thuc_hien_lenh', { lenh: { loai: 'themChu', noiDung: 'A' } }).chu).toBe('Đang thêm chữ');
    const r = cauBuoc('thuc_hien_lenh', { lenh: [{ loai: 'themChu' }, { loai: 'xoaLop' }] });
    expect(r.chu).toBe('Đang sửa bản dựng (2 lệnh)');
    expect(r.chiTiet).toContain('xoaLop');
    expect(cauBuoc('thuc_hien_lenh', null).chu).toBe('Đang sửa bản dựng');
    expect(cauBuoc('thuc_hien_lenh', { lenh: [null, 3] }).chu).toBe('Đang sửa bản dựng');
  });
});

describe('trạng thái khối "đang làm"', () => {
  it('bước mới ⇒ bước trước xong; tiến độ bước i (không biết n)', () => {
    let l = luotMoi('l1', 'luot:ai-1', undefined, 0);
    expect(chuTienDo(tienDoLuot(l))).toBe('Đang nghĩ…');
    l = themBuocLuot(l, 'mcp__ctlt__doc_du_an');
    expect(tienDoLuot(l)).toEqual({ i: 1, dangLam: 'Đang đọc dự án' });
    l = themBuocLuot(l, 'mcp__ctlt__cat_khoang_lang');
    expect(l.buoc.map((b) => b.tt)).toEqual(['xong', 'dang']);
    expect(chuTienDo(tienDoLuot(l))).toBe('Bước 2');
    l = xongBuocLuot(l);
    expect(l.buoc.map((b) => b.tt)).toEqual(['xong', 'xong']);
    expect(xongBuocLuot(l)).toBe(l);
  });
  it('lỗi công cụ ⇒ đúng bước đang chạy thành lỗi', () => {
    let l = themBuocLuot(themBuocLuot(luotMoi('l', 'k', undefined, 0), 'doc_du_an'), 'tao_phu_de');
    l = loiBuocLuot(l, 'Whisper hỏng');
    expect(l.buoc.map((b) => b.tt)).toEqual(['xong', 'loi']);
    expect(l.buoc[1].loi).toBe('Whisper hỏng');
    expect(loiBuocLuot(luotMoi('x', 'k', undefined, 0), 'a').buoc).toEqual([]);
  });
  it('Dừng ⇒ bước đang chạy thành "dung", lượt ghi kết quả + giờ', () => {
    let l = themBuocLuot(themBuocLuot(luotMoi('l', 'k', undefined, 10), 'doc_du_an'), 'cat_tu_dem');
    l = ketThucLuot(l, 'dung', 99);
    expect(l.buoc.map((b) => b.tt)).toEqual(['xong', 'dung']);
    expect(l.ketQua).toBe('dung');
    expect(l.ketThuc).toBe(99);
    expect(tienDoLuot(l).dangLam).toBeUndefined();
  });
  it('xong ⇒ bước còn chạy thành xong; công thức có i/n và %', () => {
    let l = luotMoi('c', 'k', undefined, 0, 4);
    l = buocCongThuc(l, 'Cắt khoảng lặng', true, 'ok', 4);
    l = buocCongThuc(l, 'Phụ đề', false, 'thiếu lời', 4);
    expect(tienDoLuot(l)).toEqual({ i: 2, n: 4, phanTram: 50 });
    expect(chuTienDo(tienDoLuot(l))).toBe('Bước 2/4');
    expect(l.buoc[1]).toMatchObject({ tt: 'loi', loi: 'thiếu lời' });
    l = ketThucLuot(themBuocLuot(l, 'x'), 'xong', 5);
    expect(l.buoc.every((b) => b.tt !== 'dang')).toBe(true);
  });
});

// ── Hoàn tác theo lượt: chạy trên lịch sử THẬT (ghiLichSu của shared/lenh.ts) ──
const sua = (d: DuAn, ten: string): DuAn => ({ ...d, capNhat: ten, lop: [...d.lop] });

describe('Hoàn tác theo lượt', () => {
  const khoa = `${TIEN_TO_LUOT}ai-1`;
  const goc = duAnMoi(10);
  it('lượt trọn một bước ⇒ được; gỡ xong về đúng dự án trước lượt', () => {
    let ls: LichSu = lichSuMoi(goc);
    ls = ghiLichSu(ls, sua(ls.hienTai, 'tay'), null, 0); // sửa tay TRƯỚC lượt
    const truoc = ls.hienTai;
    ls = ghiLichSu(ls, sua(ls.hienTai, 'ai1'), khoa, 1);
    ls = ghiLichSu(ls, sua(ls.hienTai, 'ai2'), khoa, 50_000); // cách xa vẫn gộp (khoá lượt)
    const l = { khoa, truoc };
    expect(kiemHoanTacLuot(ls, l)).toEqual({ ok: true });
    ls = hoanTac(ls);
    expect(ls.hienTai).toBe(truoc);
    expect(ls.hienTai.capNhat).toBe('tay'); // sửa tay trước lượt còn nguyên
  });
  it('sửa tay SAU lượt ⇒ từ chối', () => {
    let ls = lichSuMoi(goc);
    const truoc = ls.hienTai;
    ls = ghiLichSu(ls, sua(ls.hienTai, 'ai'), khoa, 1);
    ls = ghiLichSu(ls, sua(ls.hienTai, 'tay'), null, 2);
    expect(kiemHoanTacLuot(ls, { khoa, truoc })).toMatchObject({ ok: false, ly: 'sua-sau' });
  });
  it('sửa tay XEN GIỮA lượt ⇒ từ chối (không gỡ nhầm, không gỡ nửa vời)', () => {
    let ls = lichSuMoi(goc);
    const truoc = ls.hienTai;
    ls = ghiLichSu(ls, sua(ls.hienTai, 'ai1'), khoa, 1);
    ls = ghiLichSu(ls, sua(ls.hienTai, 'tay'), null, 2);
    ls = ghiLichSu(ls, sua(ls.hienTai, 'ai2'), khoa, 3);
    expect(ls.gop?.khoa).toBe(khoa);
    expect(kiemHoanTacLuot(ls, { khoa, truoc })).toMatchObject({ ok: false, ly: 'xen-tay' });
  });
  it('sửa tay (kéo thanh trượt, khoá khác) giữa lượt trước lệnh đầu của AI ⇒ từ chối', () => {
    let ls = lichSuMoi(goc);
    const truoc = ls.hienTai;
    ls = ghiLichSu(ls, sua(ls.hienTai, 'keo'), 'keo-x', 1);
    ls = ghiLichSu(ls, sua(ls.hienTai, 'ai'), khoa, 2);
    expect(kiemHoanTacLuot(ls, { khoa, truoc })).toMatchObject({ ok: false, ly: 'xen-tay' });
  });
  it('chỉ có sửa tay trong lúc lượt chạy (AI không sửa gì) ⇒ từ chối', () => {
    let ls = lichSuMoi(goc);
    const truoc = ls.hienTai;
    ls = ghiLichSu(ls, sua(ls.hienTai, 'tay'), null, 1);
    expect(kiemHoanTacLuot(ls, { khoa, truoc })).toMatchObject({ ok: false, ly: 'sua-sau' });
  });
  it('đã ⌘Z rồi ⇧⌘Z (khoá gộp mất) ⇒ từ chối; đã ⌘Z ⇒ "không đổi"', () => {
    let ls = lichSuMoi(goc);
    const truoc = ls.hienTai;
    ls = ghiLichSu(ls, sua(ls.hienTai, 'ai'), khoa, 1);
    ls = hoanTac(ls);
    expect(kiemHoanTacLuot(ls, { khoa, truoc })).toMatchObject({ ok: false, ly: 'khong-doi' });
    ls = lamLai(ls);
    expect(kiemHoanTacLuot(ls, { khoa, truoc })).toMatchObject({ ok: false, ly: 'sua-sau' });
  });
  it('ducking tự động thay hienTai giữ khoá ⇒ vẫn gỡ được cả lượt', () => {
    let ls = lichSuMoi(goc);
    const truoc = ls.hienTai;
    ls = ghiLichSu(ls, sua(ls.hienTai, 'ai'), khoa, 1);
    ls = { ...ls, hienTai: sua(ls.hienTai, 'ducking') };
    expect(kiemHoanTacLuot(ls, { khoa, truoc })).toEqual({ ok: true });
  });
  it('lượt khác (khoá khác) không gỡ được lượt cũ; đã hoàn tác; thiếu lịch sử', () => {
    let ls = lichSuMoi(goc);
    const truoc = ls.hienTai;
    ls = ghiLichSu(ls, sua(ls.hienTai, 'ai'), khoa, 1);
    ls = ghiLichSu(ls, sua(ls.hienTai, 'ai-2'), `${TIEN_TO_LUOT}ai-2`, 2);
    expect(kiemHoanTacLuot(ls, { khoa, truoc })).toMatchObject({ ok: false, ly: 'sua-sau' });
    expect(kiemHoanTacLuot(ls, { khoa, truoc, daHoan: true })).toMatchObject({ ly: 'da-hoan' });
    expect(kiemHoanTacLuot(undefined, { khoa, truoc })).toMatchObject({ ly: 'khong-lich-su' });
  });
});

describe('vùng vừa sửa', () => {
  const goc = duAnMoi(20);
  it('thêm lớp chữ 3–5 s ⇒ vùng 3–5', () => {
    const sau: DuAn = { ...goc, lop: [{ id: 'l1', ten: 'A', batDau: 3, ketThuc: 5 } as DuAn['lop'][number]] };
    expect(vungThayDoi(goc, sau)).toEqual({ a: 3, b: 5, toanBai: false });
  });
  it('xoá âm phụ ⇒ vùng của âm đã xoá; nhiều thay đổi ⇒ bao trọn', () => {
    const am = { id: 'a1', batDau: 8, ketThuc: 12, kieu: 'sfx' } as DuAn['amPhu'][number];
    const co: DuAn = { ...goc, amPhu: [am], lop: [{ id: 'l', batDau: 1, ketThuc: 2 } as DuAn['lop'][number]] };
    const sau: DuAn = { ...co, amPhu: [], lop: [{ id: 'l', batDau: 1, ketThuc: 2.5 } as DuAn['lop'][number]] };
    expect(vungThayDoi(co, sau)).toEqual({ a: 1, b: 12, toanBai: false });
  });
  it('cắt clip ở rãnh chính ⇒ từ clip khác đầu tiên', () => {
    const c = goc.chuoi[0];
    const hai: DuAn = { ...goc, chuoi: [{ ...c, id: 'c1', a: 0, b: 6 }, { ...c, id: 'c2', a: 6, b: 20 }] };
    const sau: DuAn = { ...hai, chuoi: [hai.chuoi[0], { ...hai.chuoi[1], a: 8 }] };
    expect(vungThayDoi(hai, sau)).toEqual({ a: 6, b: 18, toanBai: false });
  });
  it('chỉ đổi màu toàn bài ⇒ cả bài; không đổi ⇒ null', () => {
    const sau: DuAn = { ...goc, phuDe: { ...goc.phuDe, bat: !goc.phuDe.bat } };
    expect(vungThayDoi(goc, sau)).toEqual({ a: 0, b: 20, toanBai: true });
    expect(vungThayDoi(goc, goc)).toBeNull();
    expect(vungThayDoi(goc, { ...goc, capNhat: 'x' })).toBeNull();
    expect(vungThayDoi(undefined, goc)).toBeNull();
  });
});

describe('chip theo ngữ cảnh', () => {
  const ten = (n: Parameters<typeof chipTheoNguCanh>[0]) => chipTheoNguCanh(n).map((c) => c.nhan);
  it('luôn có 3 chip cố định, tổng 5–6 chip', () => {
    for (const n of [{ rong: true, coPhuDe: false, coNhac: false }, { rong: false, coPhuDe: true, coNhac: false }, { rong: false, coPhuDe: false, coNhac: true }]) {
      const ds = ten(n);
      expect(ds.slice(0, 3)).toEqual(CHIP_CO_DINH.map((c) => c.nhan));
      expect(ds.length).toBeGreaterThanOrEqual(5);
      expect(ds.length).toBeLessThanOrEqual(6);
    }
  });
  it('dự án rỗng ⇒ gợi ý ý tưởng / dựng nháp', () => {
    expect(ten({ rong: true, coPhuDe: false, coNhac: false })).toContain('Lên ý tưởng video mới');
    expect(nguCanhChip(null).rong).toBe(true);
    expect(nguCanhChip(duAnMoi(0)).rong).toBe(true);
  });
  it('có phụ đề ⇒ chip kiểu phụ đề; chưa có nhạc ⇒ chip nhạc; có nhạc ⇒ cắt theo nhịp', () => {
    expect(ten({ rong: false, coPhuDe: true, coNhac: false })).toEqual(expect.arrayContaining(['Phụ đề nảy từng từ', 'Chèn nhạc nền nhẹ']));
    expect(ten({ rong: false, coPhuDe: false, coNhac: true })).toContain('Cắt theo nhịp nhạc');
    expect(ten({ rong: false, coPhuDe: false, coNhac: true })).not.toContain('Chèn nhạc nền nhẹ');
    const d = duAnMoi(30);
    expect(nguCanhChip(d, true).coPhuDe).toBe(true);
    expect(nguCanhChip(d).coPhuDe).toBe(false);
    expect(nguCanhChip({ ...d, phuDe: { ...d.phuDe, bat: true }, amPhu: [{ kieu: 'nhac' } as DuAn['amPhu'][number]] })).toEqual({ rong: false, coPhuDe: true, coNhac: true });
  });
});

describe('nhanBuoc (lịch sử chat không hiện tên lệnh thô)', () => {
  it('ưu tiên bảng tên cũ, rồi tới CAU_BUOC dạng đã xong', () => {
    expect(nhanBuoc('cat_khoang_lang', { cat_khoang_lang: 'Cắt khoảng lặng' })).toBe('Cắt khoảng lặng');
    expect(nhanBuoc('mcp__ctlt__tu_kiem')).toBe('Tự kiểm bản dựng');
    for (const t of ['hieu_video', 'tim_doan', 'tu_kiem', 'thao_tac']) expect(nhanBuoc(t)).not.toMatch(/_/);
  });
  it('tên lạ vẫn không vỡ (tên gọn, không có dấu gạch dưới)', () => {
    expect(nhanBuoc('mcp__ctlt__cong_cu_moi_toanh')).toBe('Cong cu moi toanh');
  });
});

