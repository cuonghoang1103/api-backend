import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  CONG_CU_LOI, CONG_THUC_SAN, DINH_DANG_GOI, PHIEN_BAN_GOI, chuanHoaDsCongThuc, docGoiCongThuc, doGiong, doiCho, gopCongThuc,
  kiemCongThuc, nenGoiYLuu, promptDayDu, taoGoiCongThuc, tenGoiY, timCongThuc, tomTatKetQua, type NguCanhKiem,
} from './congThuc';
import { MO_TA_LENH } from './lenh';

const thuMucCongCu = path.join(__dirname, '../../resources/mcp/cong-cu');
const congCuJson = fs.readdirSync(thuMucCongCu).filter((f) => f.endsWith('.json'))
  .flatMap((f) => (JSON.parse(fs.readFileSync(path.join(thuMucCongCu, f), 'utf8')) as Array<{ name: string }>).map((c) => c.name));
const MOI_CONG_CU = new Set<string>([...CONG_CU_LOI, ...congCuJson]);

const nc = (x: Partial<NguCanhKiem> = {}): NguCanhKiem => ({
  congCu: MOI_CONG_CU, coPhuDe: true, coNhacDuAn: true, khoLoai: { 'video-stock': 3, 'nhac-nen': 5 }, tongDai: 120, coNao: true, ...x,
});

describe('công thức dựng sẵn', () => {
  it('đủ 12 chip, id/tên không trùng, có mô tả + prompt', () => {
    expect(CONG_THUC_SAN).toHaveLength(12);
    expect(new Set(CONG_THUC_SAN.map((c) => c.id)).size).toBe(12);
    expect(new Set(CONG_THUC_SAN.map((c) => c.ten)).size).toBe(12);
    for (const c of CONG_THUC_SAN) { expect(c.moTa.length).toBeGreaterThan(10); expect(c.prompt.length).toBeGreaterThan(40); }
  });

  it('chỉ dùng công cụ có thật (lõi + resources/mcp/cong-cu) và lệnh có trong MO_TA_LENH', () => {
    for (const c of CONG_THUC_SAN) {
      for (const b of c.buoc ?? []) {
        expect(MOI_CONG_CU.has(b.cong), `${c.id}: ${b.cong}`).toBe(true);
        const l = (b.thamSo?.lenh ?? null) as { loai?: string } | null;
        if (l) expect(l.loai! in MO_TA_LENH, `${c.id}: lệnh ${l.loai}`).toBe(true);
      }
      for (const t of c.dieuKien?.congCu ?? []) expect(MOI_CONG_CU.has(t), `${c.id}: ${t}`).toBe(true);
      // Tên công cụ nhắc trong prompt (dạng snake_case) phải có thật — trừ tham số và ap_look (công cụ tuỳ chọn, có thì dùng).
      const THAM_SO = new Set(['tu_de_xuat', 'nghe_thu', 'ap_look']);
      for (const t of c.prompt.replace(/"[^"]*"/g, '""').match(/\b[a-z]+(?:_[a-z0-9]+)+\b/g) ?? []) if (!THAM_SO.has(t)) expect(MOI_CONG_CU.has(t), `${c.id}: prompt nhắc ${t}`).toBe(true);
      // Lệnh nhắc trong prompt (thuc_hien_lenh <lenh>) có thật.
      for (const m of c.prompt.matchAll(/thuc_hien_lenh \{? ?(?:loai: ")?([a-zA-Z]+)/g)) expect(m[1] in MO_TA_LENH, `${c.id}: lệnh ${m[1]}`).toBe(true);
    }
  });

  it('prompt đầy đủ có tiền tố công thức; công thức của tôi gửi nguyên văn', () => {
    expect(promptDayDu(CONG_THUC_SAN[0])).toMatch(/^\[CÔNG THỨC "Bỏ ngập ngừng"\]/);
    expect(promptDayDu({ ten: 'x', prompt: 'làm y', cuaToi: true })).toBe('làm y');
  });
});

describe('kiemCongThuc', () => {
  const tim = (id: string) => CONG_THUC_SAN.find((c) => c.id === id)!;
  it('đủ dữ liệu ⇒ chạy thẳng khi có chuỗi bước', () => {
    expect(kiemCongThuc(tim('bo-ngap-ngung'), nc())).toEqual({ chay: true, cach: 'truc-tiep' });
    expect(kiemCongThuc(tim('look-dien-anh'), nc({ coNao: false }))).toEqual({ chay: true, cach: 'truc-tiep' });
  });
  it('không có chuỗi bước ⇒ qua AI; không có AI ⇒ mờ + lý do', () => {
    expect(kiemCongThuc(tim('ban-doc-60s'), nc()).cach).toBe('ai');
    const r = kiemCongThuc(tim('ban-doc-60s'), nc({ coNao: false }));
    expect(r.chay).toBe(false);
    expect(r.lyDo).toMatch(/Trợ lý AI/);
  });
  it('thiếu phụ đề ⇒ AI tự tạo được; không có AI ⇒ lý do "chưa có phụ đề"', () => {
    expect(kiemCongThuc(tim('phu-de-tiktok'), nc({ coPhuDe: false })).cach).toBe('ai');
    expect(kiemCongThuc(tim('phu-de-tiktok'), nc({ coPhuDe: false, coNao: false })).lyDo).toMatch(/phụ đề/);
  });
  it('thiếu công cụ / kho / độ dài / nhạc ⇒ mờ dù có AI', () => {
    expect(kiemCongThuc(tim('goi-dang-bai'), nc({ congCu: [...CONG_CU_LOI] })).lyDo).toMatch(/goi_dang_bai/);
    expect(kiemCongThuc(tim('chen-b-roll'), nc({ khoLoai: {} })).lyDo).toMatch(/video stock/);
    expect(kiemCongThuc(tim('reels-tu-video-dai'), nc({ tongDai: 33 })).lyDo).toMatch(/33 s/);
    expect(kiemCongThuc(tim('cat-theo-nhip'), nc({ coNhacDuAn: false, khoLoai: {} })).chay).toBe(false);
    expect(kiemCongThuc(tim('cat-theo-nhip'), nc({ coNhacDuAn: false })).chay).toBe(true);
  });
});

describe('tệp công thức của tôi', () => {
  const ds = [
    { id: 'a1', ten: 'Chữ vàng mở đầu', prompt: 'Thêm tiêu đề vàng 3 giây đầu', cheDo: 'sua' as const, taoLuc: 1 },
    { id: 'b2', ten: 'Ý tưởng Reel', prompt: 'Lên ý tưởng Reel 30 s', cheDo: 'y-tuong' as const, taoLuc: 2 },
  ];
  it('xuất ⇒ nhập ra đúng danh sách', () => {
    const g = taoGoiCongThuc(ds, new Date('2026-12-15T00:00:00Z'));
    expect(g.dinhDang).toBe(DINH_DANG_GOI);
    expect(g.phienBan).toBe(PHIEN_BAN_GOI);
    const r = docGoiCongThuc(JSON.stringify(g));
    expect(r).toEqual({ ok: true, ds, boQua: 0 });
  });
  it('từ chối JSON hỏng, sai định dạng, phiên bản mới hơn, thiếu mảng', () => {
    expect(docGoiCongThuc('{oops')).toMatchObject({ ok: false, loi: expect.stringMatching(/JSON/) });
    expect(docGoiCongThuc({ dinhDang: 'khac', phienBan: 1, congThuc: [] })).toMatchObject({ ok: false, loi: expect.stringMatching(/định dạng/) });
    expect(docGoiCongThuc({ dinhDang: DINH_DANG_GOI, phienBan: 99, congThuc: [] })).toMatchObject({ ok: false, loi: expect.stringMatching(/mới hơn/) });
    expect(docGoiCongThuc({ dinhDang: DINH_DANG_GOI, phienBan: 1 })).toMatchObject({ ok: false, loi: expect.stringMatching(/congThuc/) });
    expect(docGoiCongThuc([1, 2])).toMatchObject({ ok: false });
  });
  it('chuẩn hoá: bỏ mục hỏng, cắt tên dài, id trùng ⇒ id mới, chế độ lạ ⇒ sua', () => {
    const r = chuanHoaDsCongThuc([{ ten: '', prompt: 'x' }, { id: 'a', ten: 'A'.repeat(80), prompt: 'p', cheDo: 'bay' }, { id: 'a', ten: 'B', prompt: 'q' }, 5]);
    expect(r).toHaveLength(2);
    expect(r[0].ten).toHaveLength(40);
    expect(r[0].cheDo).toBe('sua');
    expect(r[1].id).not.toBe('a');
    const g = docGoiCongThuc({ dinhDang: DINH_DANG_GOI, phienBan: 1, congThuc: [{ ten: 'x' }, ds[0]] });
    expect(g).toMatchObject({ ok: true, boQua: 1 });
  });
  it('gộp khi nhập: trùng hẳn ⇒ bỏ, trùng tên ⇒ đổi tên', () => {
    const r = gopCongThuc(ds, [ds[0], { ...ds[1], id: 'zz', prompt: 'khác hẳn' }, { id: 'c3', ten: 'Mới', prompt: 'm', cheDo: 'sua', taoLuc: 3 }]);
    expect(r.them).toBe(2);
    expect(r.trung).toBe(1);
    expect(r.ds.map((c) => c.ten)).toEqual(['Chữ vàng mở đầu', 'Ý tưởng Reel', 'Ý tưởng Reel (2)', 'Mới']);
  });
  it('kéo thả đổi chỗ', () => {
    expect(doiCho(['a', 'b', 'c', 'd'], 0, 2)).toEqual(['b', 'c', 'a', 'd']);
    expect(doiCho(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b']);
    expect(doiCho(['a', 'b'], 5, 0)).toEqual(['a', 'b']);
  });
});

describe('so khớp mờ ⇒ đề xuất lưu', () => {
  it('độ giống bỏ dấu, bỏ từ rỗng, số coi như nhau', () => {
    expect(doGiong('Thêm chữ MÙA ĐÔNG 3 giây đầu', 'thêm chữ mùa đông 5 giây đầu nhé')).toBe(1);
    expect(doGiong('Làm màu ấm kiểu phim', 'xuất bản dọc tiktok')).toBe(0);
  });
  it('rất giống ⇒ lần 2 đã gợi ý; giống vừa ⇒ cần lần 3; đã lưu / đã bỏ ⇒ thôi', () => {
    const cau = 'Thêm chữ tiêu đề vàng kiểu điện ảnh ở 3 giây đầu';
    expect(nenGoiYLuu([], cau, [])).toBe(false);
    expect(nenGoiYLuu(['thêm chữ tiêu đề vàng kiểu điện ảnh ở 5 giây đầu'], cau, [])).toBe(true);
    const vua = 'Thêm chữ tiêu đề vàng điện ảnh đầu video';
    expect(doGiong(vua, cau)).toBeGreaterThanOrEqual(0.6);
    expect(doGiong(vua, cau)).toBeLessThan(0.85);
    expect(nenGoiYLuu([vua], cau, [])).toBe(false);
    expect(nenGoiYLuu([vua, vua], cau, [])).toBe(true);
    expect(nenGoiYLuu([cau], cau, [cau])).toBe(false);
    expect(nenGoiYLuu([cau], cau, [], [cau])).toBe(false);
    expect(nenGoiYLuu(['ok', 'ok'], 'ok', [])).toBe(false);
  });
  it('tên gợi ý gọn, tìm công thức theo id / tên không dấu', () => {
    expect(tenGoiY('thêm chữ vàng')).toBe('Thêm chữ vàng');
    expect(tenGoiY('Thêm tiêu đề MÙA ĐÔNG kiểu điện ảnh ở 3 giây đầu, chữ hiện từng từ').length).toBeLessThanOrEqual(33);
    expect(timCongThuc(CONG_THUC_SAN, 'phu de tiktok')?.id).toBe('phu-de-tiktok');
    expect(timCongThuc(CONG_THUC_SAN, 'look-dien-anh')?.ten).toBe('Look điện ảnh');
    expect(timCongThuc(CONG_THUC_SAN, 'không có')).toBeNull();
  });
  it('tóm tắt kết quả bước', () => {
    expect(tomTatKetQua({ loi: 'Hỏng' })).toBe('Hỏng');
    expect(tomTatKetQua({ ketQua: 'Đã cắt 4 chỗ' })).toBe('Đã cắt 4 chỗ');
    expect(tomTatKetQua({ ketQua: { loi: [1, 2] } })).toBe('2 lỗi');
    expect(tomTatKetQua({ ketQua: [{ loai: 'datMau', ok: true }] })).toBe('1/1 lệnh xong (datMau)');
    expect(tomTatKetQua({ ketQua: { daAp: true, cauHinh: { khuOn: 'manh', khuVang: false, eq: 'giang-bai' }, do: { mang: [1] } } })).toBe('daAp có · cauHinh: khuOn manh, eq giang-bai');
    expect(tomTatKetQua({ ketQua: [{ loai: 'xoaLop', loi: 'Không có lớp' }, { loai: 'datMau', ok: true }] })).toMatch(/^1\/2 .*lỗi: Không có lớp/);
  });
});
