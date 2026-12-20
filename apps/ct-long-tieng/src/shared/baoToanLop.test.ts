/**
 * P0 (báo cáo kiểm thử 21/12): đổi tốc độ 1,00× → 1,80× → 1,00× bằng thanh tốc độ làm 17 lớp phủ còn 12, chỉ hoàn tác
 * mới lấy lại được. Nguyên nhân: `suaClip {toc}` dời lớp bằng `dieuChinhDai` = XOÁ khoảng [cuối mới, cuối cũ] khi clip
 * ngắn lại ⇒ lớp nằm trọn ở đuôi clip bị bỏ, lớp chồng mép bị xén. Bộ test này tái hiện đúng kịch bản (clip 16,3 s, 17
 * lớp rải đều) và khoá mọi thao tác thời gian khác: speed ramp, đóng băng, chạy ngược, tách, xoá clip, cắt đầu/cuối.
 */
import { describe, expect, it } from 'vitest';
import { tongDaiChuoi } from './chuoi';
import { chuanHoaDuAn, duAnMoi, type DuAn } from './duAn';
import { apDung, hoanTac, lamLai, lichSuMoi, thucHienLenh, type Lenh } from './lenh';

const DAI = 16.3;

/** Dự án mẫu như báo cáo: 1 clip 16,3 s, 17 lớp chữ rải đều (lớp cuối chạm cuối clip), 1 video phủ, 1 mốc. */
function mau17(): DuAn {
  let d = duAnMoi(DAI);
  for (let k = 0; k < 17; k += 1) {
    const a = Math.round(k * 0.9 * 1000) / 1000;
    d = apDung(d, { loai: 'themChu', noiDung: `Lớp ${k + 1}`, batDau: a, ketThuc: Math.min(DAI, a + 1.2) }).duAn;
  }
  d = apDung(d, { loai: 'themVideoPhu', nguon: 'muc-broll', a: 2, b: 4, batDau: 12 }).duAn;
  d = apDung(d, { loai: 'themDanhDau', t: 14 }).duAn;
  return d;
}

const moc = (d: DuAn) => d.lop.map((l) => [l.id, l.batDau, l.ketThuc] as const);
const gan = (x: number, y: number, e = 0.011) => Math.abs(x - y) <= e;

/** Kéo thanh tốc độ như người dùng: nhiều bước trung gian, cùng khoá gộp ⇒ MỘT bước ⌘Z. */
function keoToc(ls: ReturnType<typeof lichSuMoi>, id: string, tu: number, den: number, buoc: number, luc: number) {
  let l = ls;
  for (let k = 1; k <= buoc; k += 1) {
    const v = Math.round((tu + ((den - tu) * k) / buoc) * 100) / 100;
    const r = thucHienLenh(l, { loai: 'suaClip', id, toc: v }, DAI, `toc-${id}`, luc + k * 10);
    expect(r.kq.loi).toBeUndefined();
    l = r.ls;
  }
  return l;
}

describe('P0 — đổi tốc độ không làm mất lớp phủ', () => {
  it('1× → 1,8× → 1× (một lệnh mỗi chiều): đủ 17 lớp, đúng mốc cũ', () => {
    const d0 = mau17();
    expect(d0.lop).toHaveLength(17);
    const nhanh = apDung(d0, { loai: 'suaClip', id: 'c1', toc: 1.8 });
    expect(nhanh.loi).toBeUndefined();
    expect(nhanh.canhBao).toBeUndefined();
    expect(nhanh.duAn.lop).toHaveLength(17);
    expect(gan(tongDaiChuoi(nhanh.duAn.chuoi), DAI / 1.8)).toBe(true);
    // Lớp trong clip co theo nội dung: lớp bắt đầu ở 9 s (giây nguồn 9) ⇒ 9 / 1,8 = 5 s.
    const l11 = nhanh.duAn.lop.find((l) => l.batDau > 4.9 && l.batDau < 5.1);
    expect(l11).toBeTruthy();
    // Không lớp nào vượt cuối bản dựng mới.
    for (const l of nhanh.duAn.lop) expect(l.ketThuc).toBeLessThanOrEqual(tongDaiChuoi(nhanh.duAn.chuoi) + 0.011);
    const ve = apDung(nhanh.duAn, { loai: 'suaClip', id: 'c1', toc: 1 }).duAn;
    expect(ve.lop).toHaveLength(17);
    moc(d0).forEach(([id, a, b], k) => {
      const [id2, a2, b2] = moc(ve)[k];
      expect(id2).toBe(id);
      expect(gan(a2, a) && gan(b2, b)).toBe(true);
    });
    // Video phủ + mốc cũng đi theo nội dung rồi về đúng chỗ.
    expect(gan(ve.videoPhu[0].batDau, 12)).toBe(true);
    expect(gan(ve.danhDau[0].t, 14)).toBe(true);
  });

  it('kéo thanh trượt nhiều bước (gộp 1 bước ⌘Z) rồi kéo về: vẫn 17 lớp, lệch ≤ 0,02 s; undo/redo đúng', () => {
    const d0 = mau17();
    let ls = lichSuMoi(d0);
    ls = keoToc(ls, 'c1', 1, 1.8, 16, 1000);
    expect(ls.truoc).toHaveLength(1); // cả lần kéo = 1 bước
    expect(ls.hienTai.lop).toHaveLength(17);
    ls = keoToc(ls, 'c1', 1.8, 1, 16, 5000);
    expect(ls.hienTai.lop).toHaveLength(17);
    moc(d0).forEach(([, a, b], k) => {
      const [, a2, b2] = moc(ls.hienTai)[k];
      expect(gan(a2, a, 0.02) && gan(b2, b, 0.02)).toBe(true);
    });
    // Hoàn tác 2 lần ⇒ đúng trạng thái đầu; làm lại ⇒ 1,8×.
    const u = hoanTac(hoanTac(ls));
    expect(u.hienTai).toBe(d0);
    const r = lamLai(u);
    expect(r.hienTai.chuoi[0].toc).toBe(1.8);
    expect(r.hienTai.lop).toHaveLength(17);
  });

  it('lưu rồi mở lại (JSON + chuẩn hoá) giữ nguyên 17 lớp ở cả trạng thái 1,8×', () => {
    const d = apDung(mau17(), { loai: 'suaClip', id: 'c1', toc: 1.8 }).duAn;
    const mo = chuanHoaDuAn(JSON.parse(JSON.stringify(d)), DAI);
    expect(mo.lop).toHaveLength(17);
    expect(mo.chuoi[0].toc).toBe(1.8);
    expect(moc(mo)).toEqual(moc(d));
    const ve = apDung(mo, { loai: 'suaClip', id: 'c1', toc: 1 }).duAn;
    expect(ve.lop).toHaveLength(17);
  });

  it('nhiều clip: đổi tốc độ clip giữa ⇒ lớp của clip sau dồn theo, không lớp nào mất', () => {
    let d = mau17();
    d = apDung(d, { loai: 'catTai', t: 5 }).duAn;
    d = apDung(d, { loai: 'catTai', t: 10 }).duAn;
    expect(d.chuoi).toHaveLength(3);
    const giua = d.chuoi[1].id;
    const r = apDung(d, { loai: 'suaClip', id: giua, toc: 4 }).duAn;
    expect(r.lop).toHaveLength(17);
    const ve = apDung(r, { loai: 'suaClip', id: giua, toc: 1 }).duAn;
    moc(d).forEach(([, a, b], k) => { const [, a2, b2] = moc(ve)[k]; expect(gan(a2, a) && gan(b2, b)).toBe(true); });
  });
});

describe('P0 — rà các thao tác thời gian khác', () => {
  const ops: Array<[string, Lenh]> = [
    ['speed ramp hero', { loai: 'tocDo', id: 'c1', preset: 'hero' }],
    ['speed ramp + giữ độ dài', { loai: 'tocDo', id: 'c1', preset: 'montage', giuDai: true }],
    ['đóng băng 1 s tại 10,7', { loai: 'dongBang', t: 10.7, dai: 1 }],
    ['chạy ngược', { loai: 'chayNguoc', id: 'c1' }],
    ['tách tại 8', { loai: 'catTai', t: 8 }],
  ];
  for (const [ten, l] of ops) {
    it(`${ten}: giữ đủ 17 lớp, không cảnh báo`, () => {
      const r = apDung(mau17(), l);
      expect(r.loi).toBeUndefined();
      expect(r.duAn.lop).toHaveLength(17);
      expect(r.canhBao).toBeUndefined();
    });
  }

  it('đóng băng rồi hoàn tác qua lịch sử ⇒ về đúng 1 clip, 17 lớp', () => {
    const d0 = mau17();
    const { ls } = thucHienLenh(lichSuMoi(d0), { loai: 'dongBang', t: 10.7, dai: 1 }, DAI, null, 0);
    expect(ls.hienTai.chuoi).toHaveLength(3);
    expect(gan(tongDaiChuoi(ls.hienTai.chuoi), DAI + 1)).toBe(true);
    expect(hoanTac(ls).hienTai).toBe(d0);
  });

  it('xoá clip / cắt cuối: lớp nằm trọn trong đoạn bỏ đi theo NHƯNG có cảnh báo nêu rõ + ⌘Z lấy lại', () => {
    let d = apDung(mau17(), { loai: 'catTai', t: 12 }).duAn;
    const { ls, kq } = thucHienLenh(lichSuMoi(d), { loai: 'xoaClip', id: d.chuoi[1].id }, DAI, null, 0);
    expect(kq.canhBao).toMatch(/Đã bỏ \d+ lớp phủ/);
    expect(kq.canhBao).toMatch(/⌘Z/);
    expect(ls.hienTai.lop.length).toBeLessThan(17);
    expect(hoanTac(ls).hienTai.lop).toHaveLength(17);
    d = mau17();
    const c = apDung(d, { loai: 'catDauCuoi', cuoi: 10 });
    expect(c.canhBao).toMatch(/lớp phủ/);
    expect(c.canhBao).toMatch(/video phủ/); // video phủ 12–14 s nằm trọn trong đoạn bỏ
  });

  it('xoá lớp chủ ý ⇒ không cảnh báo', () => {
    const r = apDung(mau17(), { loai: 'xoaLop', id: 'l1' });
    expect(r.canhBao).toBeUndefined();
  });
});

describe('liên kết lớp (ripple / tự do)', () => {
  it('tắt liên kết: rút ngắn rồi kéo dài lại ⇒ lớp đứng yên, KHÔNG mất lớp nào, không cảnh báo', () => {
    let d = apDung(mau17(), { loai: 'datLienKet', bat: false }).duAn;
    expect(d.lienKet).toBe(false);
    const d0 = d;
    const r = apDung(d, { loai: 'catDauCuoi', cuoi: 8 });
    expect(r.canhBao).toBeUndefined();
    expect(r.duAn.lop).toEqual(d0.lop); // lớp sau 8 s nằm ngoài thời lượng nhưng vẫn giữ
    expect(r.duAn.videoPhu).toEqual(d0.videoPhu);
    d = apDung(r.duAn, { loai: 'suaClip', id: 'c1', toc: 1.8 }).duAn;
    expect(d.lop).toEqual(d0.lop);
    // Bật lại ⇒ trường biến mất (mặc định = liên kết), lưu/mở lại giữ cờ.
    expect(chuanHoaDuAn(JSON.parse(JSON.stringify(d)), DAI).lienKet).toBe(false);
    expect('lienKet' in apDung(d, { loai: 'datLienKet', bat: true }).duAn).toBe(false);
  });

  it('chèn clip giữa (liên kết) ⇒ lớp + video phủ + mốc phía sau dồn đúng độ dài clip chèn', () => {
    const d = mau17();
    const r = apDung(d, { loai: 'chenDoan', nguon: 'muc-khac', a: 0, b: 3, t: 10 }).duAn;
    expect(r.lop).toHaveLength(17);
    expect(gan(r.videoPhu[0].batDau, 15)).toBe(true);
    expect(gan(r.danhDau[0].t, 17)).toBe(true);
  });
});
