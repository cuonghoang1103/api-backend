import { describe, expect, it } from 'vitest';
import { duAnMoi, type DuAn, type KhungXuat, type Lop } from './duAn';
import { apDung, type Lenh } from './lenh';
import { taoMotion } from './motion';
import { lenhCaption } from './chuDongLoi';
import { capChong, danLaiTheoKhung, hopUoc, khungSangNguon, laLopNen, neChong, nguonSangKhung } from './danKhung';
import { THU_VIEN_MOTION } from './thuVienMotion';
import { VUNG_UI_DOC_CHUNG, VUNG_UI_NEN_TANG, vungAnToanTiLe } from './vungNenTang';
import { lenhSuaSoat, soat, VUNG_UI_DOC, type HopChu } from './soatBanXuat';
import type { Tu } from './phuDeDong';

const R_CUA: Record<'16:9' | '9:16', number> = { '16:9': 16 / 9, '9:16': 9 / 16 };
const RGOC = 16 / 9; // video nguồn quay ngang

function chen(khung: KhungXuat, ma: string, them: Record<string, unknown> = {}, d0?: DuAn): DuAn {
  let d = d0 ?? apDung(duAnMoi(30), { loai: 'datKhung', khung }).duAn;
  if (d.xuat.khung !== khung) d = apDung(d, { loai: 'datKhung', khung }).duAn;
  const kq = apDung(d, { loai: 'themMotion', mau: ma, batDau: 2, tiLe: R_CUA[khung as '16:9'], rGoc: RGOC, ...them } as Lenh);
  expect(kq.loi, ma).toBeUndefined();
  return kq.duAn;
}
const doiKhung = (d: DuAn, khung: KhungXuat): DuAn => apDung(d, { loai: 'datKhung', khung }).duAn;
const pxW = (R: number) => (R >= 1 ? 1080 * R : 1080);
const pxH = (R: number) => (R >= 1 ? 1080 : 1080 / R);

/** Lớp dựng mới ở tỉ lệ R (cùng tham số) — chuẩn để so bản dàn lại. */
function moi(ma: string, R: number, them: Record<string, unknown> = {}): Lop[] {
  return taoMotion({ mau: ma, batDau: 2, ...them } as never, R) as unknown as Lop[];
}

describe('bảng vùng UI nền tảng (một nguồn chung)', () => {
  it('vùng dọc chung = cạnh lớn nhất của TikTok / Reels / Shorts, Soát dùng đúng bảng đó', () => {
    for (const c of ['tren', 'duoi', 'phai', 'trai'] as const) {
      expect(VUNG_UI_DOC_CHUNG[c]).toBe(Math.max(...Object.values(VUNG_UI_NEN_TANG).map((v) => v[c])));
    }
    expect(VUNG_UI_DOC).toEqual(VUNG_UI_DOC_CHUNG);
    const v = vungAnToanTiLe(9 / 16);
    expect(v).toMatchObject({ x0: VUNG_UI_DOC_CHUNG.trai, x1: 1 - VUNG_UI_DOC_CHUNG.phai, y0: VUNG_UI_DOC_CHUNG.tren, y1: 1 - VUNG_UI_DOC_CHUNG.duoi });
  });
});

describe('điểm khung ⇄ nguồn', () => {
  it('cắt và nền mờ: đi rồi về đúng điểm', () => {
    for (const cachVua of ['cat', 'nen-mo'] as const) {
      for (const R of [9 / 16, 1, 16 / 9]) {
        const x = { khung: '9:16' as const, cachVua, reX: 0.3, reY: 0.5 };
        const p: [number, number] = [0.47, 0.61];
        const q = khungSangNguon(p, x, R, RGOC);
        const p2 = nguonSangKhung(q, x, R, RGOC);
        expect(p2[0]).toBeCloseTo(p[0], 6);
        expect(p2[1]).toBeCloseTo(p[1], 6);
      }
    }
  });
});

describe('tự dàn lại khi đổi khung (K4b)', () => {
  for (const [tu, den] of [['9:16', '16:9'], ['16:9', '9:16']] as const) {
    it(`chèn ở ${tu} rồi đổi sang ${den}: mọi mẫu DỰNG LẠI đúng như chèn mới ở ${den} và nằm trong vùng an toàn`, () => {
      const Rd = R_CUA[den];
      const v = vungAnToanTiLe(Rd);
      for (const m of THU_VIEN_MOTION) {
        if (m.canDiem) continue; // callout: điểm đổi theo vùng cắt — kiểm riêng
        const d = doiKhung(chen(tu, m.ma), den);
        const chuan = chen(den, m.ma).lop;
        expect(d.lop.length, m.ma).toBe(chuan.length);
        d.lop.forEach((l, i) => {
          const c = chuan[i];
          expect(l.danLai?.r, m.ma).toBeCloseTo(Rd, 6);
          for (const k of ['x', 'y', 'rong'] as const) expect(l[k], `${m.ma} · ${l.ten} · ${k}`).toBeCloseTo(c[k], 4);
          if (l.loai === 'chu' && c.loai === 'chu') expect(l.co, `${m.ma} · ${l.ten}`).toBe(c.co);
          if (laLopNen(l)) return;
          const h = hopUoc(l, Rd)!;
          const ten = `${m.ma} · ${l.ten} @${den} ${JSON.stringify(h)}`;
          expect(h.x0, ten).toBeGreaterThanOrEqual(v.x0 - 0.015);
          expect(h.x1, ten).toBeLessThanOrEqual(v.x1 + 0.015);
          expect(h.y0, ten).toBeGreaterThanOrEqual(v.y0 - 0.015);
          expect(h.y1, ten).toBeLessThanOrEqual(v.y1 + 0.015);
        });
      }
    });
  }

  it('đổi đi rồi đổi về ⇒ trở lại đúng bố cục cũ (không trôi), id + thời gian giữ nguyên', () => {
    const d0 = chen('16:9', 'lt-kinh-mo', { chu: ['Cường', 'Dev'] });
    const d2 = doiKhung(doiKhung(d0, '9:16'), '16:9');
    expect(d2.lop.map((l) => [l.id, l.batDau, l.ketThuc])).toEqual(d0.lop.map((l) => [l.id, l.batDau, l.ketThuc]));
    d2.lop.forEach((l, i) => { expect(l.x).toBeCloseTo(d0.lop[i].x, 5); expect(l.y).toBeCloseTo(d0.lop[i].y, 5); });
  });

  it('chữ người dùng đã sửa được GIỮ, cỡ tự co cho vừa khung mới', () => {
    let d = chen('16:9', 'td-gach-chan');
    const id = d.lop.find((l) => l.loai === 'chu')!.id;
    d = apDung(d, { loai: 'suaLop', id, thayDoi: { noiDung: 'Một tiêu đề người dùng tự gõ khá là dài đấy' } } as Lenh).duAn;
    const d2 = doiKhung(d, '9:16');
    const l = d2.lop.find((x) => x.id === id)!;
    expect(l.loai === 'chu' && l.noiDung).toBe('Một tiêu đề người dùng tự gõ khá là dài đấy');
    const h = hopUoc(l, 9 / 16)!;
    const v = vungAnToanTiLe(9 / 16);
    expect(h.x0).toBeGreaterThanOrEqual(v.x0 - 0.01);
    expect(h.x1).toBeLessThanOrEqual(v.x1 + 0.01);
  });

  for (const [tu, den] of [['16:9', '9:16'], ['9:16', '16:9']] as const) {
    it(`tiêu điểm chèn ở ${tu} → ${den}: vẫn TRÒN (px) và chỉ đúng điểm trên video`, () => {
      // Điểm (0.55, 0.45) trên video nguồn 16:9 (rơi trong vùng an toàn của cả hai khung).
      const diemNguon: [number, number] = [0.55, 0.45];
      const x0 = { khung: tu, cachVua: 'cat' as const, reX: 0.5, reY: 0.5 };
      const diemTu = nguonSangKhung(diemNguon, x0, R_CUA[tu], RGOC);
      const d = doiKhung(chen(tu, 'co-tieu-diem', { diem: diemTu }), den);
      const Rd = R_CUA[den];
      const nen = d.lop.find((l) => l.ten.startsWith('Nền'))!;
      const vong = d.lop.find((l) => l.ten.includes('vòng sáng'))!;
      for (const l of [nen, vong]) {
        expect(l.loai).toBe('hinh');
        if (l.loai !== 'hinh') continue;
        expect(l.rong * pxW(Rd)).toBeCloseTo(l.cao * pxH(Rd), 0); // tròn thật theo pixel
      }
      const ky = nguonSangKhung(diemNguon, { ...x0, khung: den }, Rd, RGOC);
      expect(vong.x).toBeCloseTo(ky[0], 3);
      expect(vong.y).toBeCloseTo(ky[1], 3);
      expect(nen.x).toBeCloseTo(ky[0], 3);
    });
  }

  it('đổi vùng cắt (reX) ⇒ callout dời theo đúng chỗ trên video', () => {
    const d = chen('9:16', 'co-khoanh', { diem: [0.5, 0.5] });
    const d2 = apDung(d, { loai: 'datKhung', reX: 0.4 }).duAn;
    const vong = d2.lop[0];
    const ky = nguonSangKhung(khungSangNguon([0.5, 0.5], d.xuat, 9 / 16, RGOC), d2.xuat, 9 / 16, RGOC);
    expect(vong.x).toBeCloseTo(ky[0], 3);
    expect(vong.x).not.toBeCloseTo(0.5, 2);
  });

  it('xuất nhiều tỉ lệ (bản trong bộ nhớ, như HopXuat): mỗi khung dàn lại, dự án gốc không đổi', () => {
    const d = chen('16:9', 'td-dap-tu');
    const ban = (['9:16', '1:1'] as const).map((k) => danLaiTheoKhung({ ...d, xuat: { ...d.xuat, khung: k } }, { dungLai: true }).duAn);
    expect(d.lop[0].danLai?.r).toBeCloseTo(16 / 9, 6);
    expect(ban[0].lop[0].danLai?.r).toBeCloseTo(9 / 16, 6);
    expect(ban[1].lop[0].danLai?.r).toBeCloseTo(1, 6);
    expect(ban[0].lop[0].x).toBeCloseTo((moi('td-dap-tu', 9 / 16)[0] as Lop).x, 5);
  });
});

/** Lời mẫu — mỗi từ 0,3 s. */
function tuMau(): Tu[] {
  let t = 2;
  return 'Hôm nay mình nói về Docker. Container giúp ứng dụng chạy giống nhau trên mọi máy, nhanh hơn 10 lần!'.split(' ')
    .map((w) => { const x = { a: +t.toFixed(3), b: +(t + 0.26).toFixed(3), w }; t += 0.3; return x; });
}
const themCaption = (d: DuAn, R: number) => lenhCaption(tuMau(), 'hormozi', { R, rGoc: RGOC }).reduce((x, l) => apDung(x, l).duAn, d);

describe('né chồng theo vùng an toàn (K4b)', () => {
  it('9:16: caption Hormozi + thanh tiến độ + lower third cùng lúc ⇒ không cặp chữ nào đè nhau, mọi thứ trong vùng an toàn', () => {
    let d = apDung(duAnMoi(30), { loai: 'datKhung', khung: '9:16' }).duAn;
    d = themCaption(d, 9 / 16);
    d = chen('9:16', 'dn-tien-do', {}, d);
    d = chen('9:16', 'lt-kinh-mo', {}, d);
    d = apDung(d, { loai: 'datKhung', danLai: true }).duAn;
    expect(capChong(d, 9 / 16)).toEqual([]);
    const v = vungAnToanTiLe(9 / 16);
    for (const l of d.lop) {
      if (laLopNen(l)) continue;
      const h = hopUoc(l, 9 / 16)!;
      expect(h.y0, l.ten).toBeGreaterThanOrEqual(v.y0 - 0.015);
      expect(h.y1, l.ten).toBeLessThanOrEqual(v.y1 + 0.015);
    }
    // Caption giữ chỗ (ưu tiên cao) — mẫu dời, caption không đổi y.
    expect(d.lop.filter((l) => l.danLai?.loai === 'caption').every((l) => Math.abs(l.y - 0.68) < 1e-6)).toBe(true);
  });

  it('chèn ở 9:16 có né chồng rồi đổi sang 16:9 (và ngược lại) ⇒ vẫn không chồng', () => {
    for (const [tu, den] of [['9:16', '16:9'], ['16:9', '9:16']] as const) {
      let d = apDung(duAnMoi(30), { loai: 'datKhung', khung: tu }).duAn;
      d = themCaption(d, R_CUA[tu]);
      d = chen(tu, 'dn-tien-do', {}, d);
      d = chen(tu, 'ht-chip', {}, d);
      d = doiKhung(d, den);
      expect(capChong(d, R_CUA[den]), `${tu}→${den}`).toEqual([]);
    }
  });

  it('lớp người dùng tự đặt không bao giờ bị dời; mẫu nhường', () => {
    let d = apDung(duAnMoi(30), { loai: 'datKhung', khung: '9:16' }).duAn;
    d = apDung(d, { loai: 'themChu', noiDung: 'GHI CHÚ TỰ ĐẶT', batDau: 2, ketThuc: 8, kieu: { y: 0.74, co: 64 } } as Lenh).duAn;
    const tay = d.lop[0];
    d = chen('9:16', 'dn-tien-do', {}, d);
    expect(d.lop[0].y).toBe(tay.y);
    expect(capChong(d, 9 / 16)).toEqual([]);
  });

  it('neChong không có gì để né ⇒ trả đúng dự án cũ', () => {
    const d = chen('16:9', 'td-dap-tu');
    expect(neChong(d, 16 / 9).duAn).toBe(d);
  });
});

describe('Soát: chữ chồng chữ (K4b)', () => {
  const hopCua = (d: DuAn, R: number): HopChu[] => d.lop.map((l) => {
    const h = hopUoc(l, R)!;
    return { id: l.id, ten: l.ten, a: l.batDau, b: l.ketThuc, ...h, x: l.x, y: l.y, ...(l.loai === 'chu' ? { co: l.co } : {}) };
  });

  it('bắt hai lớp tự đặt đè nhau, báo giây + tên lớp, sửa = dời lớp vào chỗ trống', () => {
    let d = apDung(duAnMoi(30), { loai: 'datKhung', khung: '9:16' }).duAn;
    d = apDung(d, { loai: 'themChu', noiDung: 'DÒNG MỘT', batDau: 1, ketThuc: 6, kieu: { y: 0.5, co: 80 } } as Lenh).duAn;
    d = apDung(d, { loai: 'themChu', noiDung: 'DÒNG HAI', batDau: 3, ketThuc: 9, kieu: { y: 0.51, co: 80 } } as Lenh).duAn;
    const loi = soat(null, { duAn: d, tong: 10, tu: [], cau: [], hop: hopCua(d, 9 / 16) }, { rong: 1080, cao: 1920 });
    const c = loi.filter((x) => x.loai === 'chong-chu');
    expect(c).toHaveLength(1);
    expect(c[0]).toMatchObject({ t: 3, den: 6, muc: 'loi' });
    expect(c[0].moTa).toMatch(/DÒNG MỘT/);
    expect(c[0].sua[0]).toMatchObject({ kieu: 'doi-lop', id: d.lop[1].id });
    const d2 = lenhSuaSoat(c, d).lenh.reduce((x, l) => apDung(x, l).duAn, d);
    const loi2 = soat(null, { duAn: d2, tong: 10, tu: [], cau: [], hop: hopCua(d2, 9 / 16) }, { rong: 1080, cao: 1920 });
    expect(loi2.filter((x) => x.loai === 'chong-chu')).toHaveLength(0);
  });

  it('caption đè mẫu (chèn ngoài lệnh, chưa né) ⇒ sửa = né chồng tự động', () => {
    let d = apDung(duAnMoi(30), { loai: 'datKhung', khung: '9:16' }).duAn;
    d = chen('9:16', 'dn-tien-do', {}, d);
    // Caption chèn sau mà KHÔNG chạy né chồng (như dự án cũ) ⇒ đè thanh tiến độ.
    const cap = lenhCaption(tuMau(), 'hormozi', { R: 9 / 16, rGoc: RGOC, y: 0.72 });
    d = cap.reduce((x, l) => apDung(x, l).duAn, d);
    const loi = soat(null, { duAn: d, tong: 10, tu: [], cau: [], hop: hopCua(d, 9 / 16) }, { rong: 1080, cao: 1920 });
    const c = loi.filter((x) => x.loai === 'chong-chu');
    expect(c.length).toBeGreaterThan(0);
    expect(c[0].sua).toEqual([{ kieu: 'ne-chong' }]);
    const { lenh } = lenhSuaSoat(c, d);
    expect(lenh).toContainEqual({ loai: 'datKhung', danLai: true });
    const d2 = lenh.reduce((x, l) => apDung(x, l).duAn, d);
    expect(capChong(d2, 9 / 16)).toEqual([]);
  });

  it('lớp tự đặt đè caption ⇒ caption (ưu tiên thấp hơn) được dời đúng lớp, không phải né chồng rỗng', () => {
    let d = apDung(duAnMoi(30), { loai: 'datKhung', khung: '9:16' }).duAn;
    d = apDung(d, { loai: 'themChu', noiDung: 'GHI CHÚ', batDau: 2, ketThuc: 9, kieu: { y: 0.68, co: 70 } } as Lenh).duAn;
    d = themCaption(d, 9 / 16);
    const loi = soat(null, { duAn: d, tong: 10, tu: [], cau: [], hop: hopCua(d, 9 / 16) }, { rong: 1080, cao: 1920 });
    const c = loi.filter((x) => x.loai === 'chong-chu');
    expect(c.length).toBeGreaterThan(0);
    for (const x of c) expect(x.sua[0]?.kieu, x.moTa).toBe('doi-lop');
    expect(c.every((x) => x.sua[0]?.kieu === 'doi-lop' && x.sua[0].id !== d.lop[0].id)).toBe(true);
  });

  it('không báo cặp cùng một mẫu (xếp sát cố ý) và lớp nền phủ khung', () => {
    const d = chen('9:16', 'co-tieu-diem', { diem: [0.5, 0.5] });
    const loi = soat(null, { duAn: d, tong: 10, tu: [], cau: [], hop: hopCua(d, 9 / 16) }, { rong: 1080, cao: 1920 });
    expect(loi.filter((x) => x.loai === 'chong-chu')).toHaveLength(0);
  });
});
