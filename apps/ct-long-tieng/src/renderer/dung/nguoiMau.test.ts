import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { dungLenhXuat, type ThamSoXuat } from '../../shared/lenhXuat';
import { nguoiTheoMau, type CanvasTam, type Ve2d } from './nguoiMau';

/** Canvas 2D giả: ghi lại thứ tự thao tác (chế độ ghép lúc vẽ + nguồn vẽ). */
function canvasGia(): CanvasTam & { nhat: string[] } {
  const nhat: string[] = [];
  const c: Ve2d = {
    globalCompositeOperation: 'source-over',
    fillStyle: null,
    clearRect: () => { nhat.push('xoa'); },
    drawImage: (img) => { nhat.push(`ve:${(img as unknown as { ten: string }).ten}@${c.globalCompositeOperation}`); },
    fillRect: () => { nhat.push(`to@${c.globalCompositeOperation}`); },
    save: () => undefined,
    restore: () => undefined,
    setTransform: () => undefined,
    createRadialGradient: () => ({ addColorStop: () => undefined }),
  };
  return { width: 0, height: 0, getContext: () => c, nhat };
}
const anh = (ten: string) => ({ ten }) as unknown as CanvasImageSource;

describe('MAU — người tách ở khung xem nhận chuỗi màu như bản xuất', () => {
  it('có canvas màu ⇒ chỉ lấy ALPHA của người, điểm màu lấy từ khung đã chỉnh màu (source-in)', () => {
    const tam = canvasGia();
    const ra = nguoiTheoMau(anh('nguoi'), anh('look'), 640, 360, tam);
    expect(ra).toBe(tam);
    expect([tam.width, tam.height]).toEqual([640, 360]);
    expect(tam.nhat).toEqual(['xoa', 've:nguoi@source-over', 've:look@source-in']);
  });

  it('màu toàn bài có tối viền ⇒ phủ tối viền lên người (bản xuất lấy người từ [vc] đã có tối viền), chỉ trong người', () => {
    const tam = canvasGia();
    nguoiTheoMau(anh('nguoi'), anh('look'), 640, 360, tam, 0.4);
    expect(tam.nhat).toEqual(['xoa', 've:nguoi@source-over', 've:look@source-in', 'to@source-atop']);
  });

  it('dự án không có màu toàn bài / J6 / look (không có canvas màu) ⇒ dán người gốc như cũ', () => {
    const tam = canvasGia();
    const ng = anh('nguoi');
    expect(nguoiTheoMau(ng, null, 640, 360, tam)).toBe(ng);
    expect(tam.nhat).toEqual([]);
  });

  it('bản xuất (chuẩn): người dán lại lấy từ khung ĐÃ chỉnh màu, và chỉ chỉnh màu MỘT lần', () => {
    const goc: ThamSoXuat = {
      clip: [{ tep: '/v/a.mp4', a: 0, b: 5, coAm: false, amLuong: 1, vua: { kieu: 'gian' } }],
      amPhu: [], rong: 1280, cao: 720, fps: 30, coTieng: false, dsPhu: null, phuDeMem: [], maHoa: 'libx264', chatLuong: '720p', ra: '/tmp/ra.mp4',
      mau: { m: { lut: 'mau/x.cube', lutTen: 'X', lutManh: 1, sang: 0, tuongPhan: 0.2, baoHoa: 0.5, nhietDo: 0.6, hat: 0, toiVien: 0, lopPhu: null }, lut: '/kho/mau/x.cube', lopPhu: null },
    };
    const loc = (a: string[]) => a[a.indexOf('-filter_complex') + 1];
    // Lượt 1: hình nền = chuỗi màu đầy đủ ⇒ [vc] (tệp nền).
    const l1 = loc(dungLenhXuat({ ...goc, chiHinh: true }));
    expect(l1).toContain('lut3d');
    expect(l1.indexOf('lut3d')).toBeLessThan(l1.lastIndexOf('[vc]'));
    // Lượt 2: [vc] = tệp nền đã chỉnh màu; người = [vc] qua mặt nạ; không chỉnh màu lại.
    const l2 = loc(dungLenhXuat({ ...goc, nenSan: '/tmp/nen.mp4', tachNguoi: { mat: '/tmp/mat.mkv', dsPhuSau: '/tmp/sau.txt', xoaPhong: [] } }));
    expect(l2).not.toContain('lut3d');
    expect(l2).toContain('[vc]split=2[sn0][sn1]');
    expect(l2).toMatch(/\[sn1\]\[mk\d\]alphamerge\[sng\]/);
  });

  it('khung xem nối đủ: LookXem vẽ người qua chuỗi màu, lớp phủ dán người bằng nguoiTheoMau (không dán ảnh gốc)', () => {
    const td = fs.readFileSync(path.join(__dirname, 'TrinhDung.tsx'), 'utf8');
    expect(td).toMatch(/<LookXem [^>]*nguoi=\{[^>]*khiVe=\{khiVeLook\}/);
    expect(td).toContain('nguoiTheoMau(ng0, ngMau');
    const lx = fs.readFileSync(path.join(__dirname, 'LookXem.tsx'), 'utf8');
    expect(lx).toContain('mayNg.current.ve(l, { video: ng');
  });
});
