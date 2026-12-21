import { describe, expect, it } from 'vitest';
import { duAnMoi, type DuAn } from '../../shared/duAn';
import { hoanTac, lichSuMoi, thucHienLenh, TIEN_TO_LUOT, type Lenh, type LichSu } from '../../shared/lenh';
import { bangThayDoi, canhBaoChuChong } from './troLyKeHoach';

const khoa = `${TIEN_TO_LUOT}ai-1`;
const chay = (ls: LichSu, ds: Lenh[], k: string | null, luc = 1): LichSu => ds.reduce((l, x, i) => { const r = thucHienLenh(l, x, 20, k, luc + i); expect(r.kq.loi).toBeUndefined(); return r.ls; }, ls);

describe('AIDIFF2112 — thẻ kết quả trợ lý: bảng thay đổi + cảnh báo chữ chồng + Bỏ = một bước', () => {
  // Dựng tái hiện báo cáo GPT: dự án có sẵn chữ tiêu đề ở giữa dưới 1–6 s; AI thêm chữ mới cùng chỗ 2–5 s.
  const coSan = chay(lichSuMoi(duAnMoi(20)), [{ loai: 'themChu', noiDung: 'Tiêu đề có sẵn', batDau: 1, ketThuc: 6 }], null);
  const truoc = coSan.hienTai;
  const sauAi = chay(coSan, [
    { loai: 'themChu', noiDung: 'HÀ NỘI', batDau: 2, ketThuc: 5 },
    { loai: 'themChu', noiDung: 'Góc trên', batDau: 2, ketThuc: 5, kieu: { y: 0.1 } },
  ], khoa, 10);
  const sau: DuAn = sauAi.hienTai;

  it('liệt kê từng lớp thêm kèm thời gian', () => {
    const b = bangThayDoi(truoc, sau);
    expect(b).toEqual([
      { loai: 'them', chu: 'Thêm chữ “HÀ NỘI” 0:02.0–0:05.0' },
      { loai: 'them', chu: 'Thêm chữ “Góc trên” 0:02.0–0:05.0' },
    ]);
  });
  it('chữ mới đè chữ có sẵn cùng lúc cùng chỗ ⇒ cảnh báo; chữ ở góc trên ⇒ không', () => {
    const cb = canhBaoChuChong(truoc, sau);
    expect(cb).toHaveLength(1);
    expect(cb[0]).toMatch(/“HÀ NỘI” đè lên chữ “Tiêu đề có sẵn” trong 0:02.0–0:05.0/);
  });
  it('sửa thời gian / xoá lớp ⇒ dòng Sửa (cũ → mới) / Xoá; không đổi ⇒ rỗng', () => {
    const id = sau.lop.find((l) => l.loai === 'chu' && l.noiDung === 'HÀ NỘI')!.id;
    const doi = chay(sauAi, [{ loai: 'suaLop', id, thayDoi: { batDau: 3 } } as unknown as Lenh, { loai: 'xoaLop', id: truoc.lop[0].id } as unknown as Lenh], null, 100).hienTai;
    const b = bangThayDoi(sau, doi).map((x) => x.chu);
    expect(b.some((x) => /^Sửa chữ “HÀ NỘI”: thời gian \(0:02.0–0:05.0 → 0:03.0–0:05.0\)$/.test(x))).toBe(true);
    expect(b).toContain('Xoá chữ “Tiêu đề có sẵn” 0:01.0–0:06.0');
    expect(bangThayDoi(sau, sau)).toEqual([]);
    expect(bangThayDoi(sau, { ...sau, mau: { ...sau.mau, hat: 0.25 } })).toEqual([{ loai: 'sua', chu: 'Cài đặt toàn bài: màu' }]);
  });
  it('cả lượt AI là MỘT bước ⌘Z: Bỏ một lần ⇒ về đúng dự án trước lượt', () => {
    expect(hoanTac(sauAi).hienTai).toBe(truoc);
  });
});
