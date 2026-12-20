/**
 * P0 (báo cáo 21/12): "Tự cắt theo nhịp" luôn báo "Chưa có đoạn con" dù đã lưu đoạn 0:00–0:05 gắn 3/5 sao ở "Xem bản
 * gốc", kể cả với dự án có Multicam và sau khi mở lại. Tái hiện bằng mô hình hai màn (trình dựng giữ lịch sử trong bộ nhớ
 * + tự lưu; màn xem nguồn) trên đĩa giả, rồi khoá cách sửa: một bản dự án đang mở (`duAnDangMo.ts`).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { chuanHoaDuAn, duAnMoi, type DuAn } from '../shared/duAn';
import { apDung, hoanTac, lamLai, lichSuMoi, thucHienLenh, type LichSu, type Lenh } from '../shared/lenh';
import { chayLenhNguon, dangKyDuAnMo, napDuAnNguon } from './duAnDangMo';

const DAI = 16.3;
const MUC = '2026-12-21 ct-studio-demo-reel-ex copy';

/** Đĩa giả: lưu JSON như main (mở lại = parse + chuẩn hoá). */
function taoDia() {
  const kho = new Map<string, string>();
  return {
    doc: async (id: string) => ({ duAn: kho.has(id) ? JSON.parse(kho.get(id)!) : null, thoiLuong: DAI }),
    ghi: async (id: string, d: DuAn) => { kho.set(id, JSON.stringify(d)); return { ok: true }; },
    moLai: (id: string) => chuanHoaDuAn(JSON.parse(kho.get(id)!), DAI),
  };
}

/** Trình dựng giả: lịch sử undo + "tự lưu" mỗi lệnh (thật: 0,7 s sau thay đổi cuối). */
function taoTrinhDung(dau: DuAn, dia: ReturnType<typeof taoDia>) {
  const td = { ls: lichSuMoi(dau) as LichSu };
  const thucHien = (l: Lenh, k: string | null = null) => {
    const r = thucHienLenh(td.ls, l, DAI, k, Date.now());
    td.ls = r.ls;
    if (!r.kq.loi) void dia.ghi(MUC, td.ls.hienTai);
    return r.kq;
  };
  return { td, thucHien };
}

/** 47 nhịp ~173 BPM như báo cáo (mỗi 4 nhịp một phách mạnh). */
const NHIP: Lenh = {
  loai: 'datMocNhip',
  beat: Array.from({ length: 47 }, (_, i) => Math.round(i * (60 / 173) * 1000) / 1000),
  downbeat: Array.from({ length: 12 }, (_, i) => Math.round(i * 4 * (60 / 173) * 1000) / 1000),
};

/** Dự án multicam 2 góc (bản sao cùng tệp, lệch 0) như báo cáo. */
function duAnMulticam(): DuAn {
  const r = apDung(duAnMoi(DAI), { loai: 'taoMulticam', goc: [{ nguon: '' }, { nguon: 'muc-copy-2', lech: 0, toc: 1, tinCay: 1, dai: DAI }] }, DAI);
  expect(r.loi).toBeUndefined();
  return r.duAn;
}

let huy: Array<() => void> = [];
afterEach(() => { for (const h of huy) h(); huy = []; });

describe('P0 — tái hiện mô hình CŨ (màn xem nguồn đọc/ghi đĩa riêng)', () => {
  it('đoạn con lưu ở xem nguồn không tới trình dựng, rồi bị tự lưu của trình dựng GHI ĐÈ', async () => {
    const dia = taoDia();
    const { td, thucHien } = taoTrinhDung(duAnMoi(DAI), dia);
    thucHien(NHIP);
    // Xem nguồn (cũ): đọc đĩa, thêm đoạn 0–5 + 5 sao, ghi đĩa.
    let nguon = chuanHoaDuAn((await dia.doc(MUC)).duAn, DAI);
    nguon = apDung(nguon, { loai: 'themDoanCon', a: 0, b: 5, sao: 5 }, DAI).duAn;
    await dia.ghi(MUC, nguon);
    expect(dia.moLai(MUC).doanCon).toHaveLength(1); // "mở lại nguồn vẫn thấy đoạn và sao"
    // Về Dựng, lọc 3 sao ⇒ lỗi trên bản trong bộ nhớ.
    expect(thucHien({ loai: 'catTheoNhip', saoToiThieu: 3 }).loi).toMatch(/Chưa có đoạn con/);
    // Sửa bất kỳ trong trình dựng ⇒ tự lưu ⇒ đoạn con trên đĩa biến mất.
    thucHien({ loai: 'themChu', noiDung: 'x', batDau: 1 });
    expect(dia.moLai(MUC).doanCon).toHaveLength(0);
    expect(td.ls.hienTai.doanCon).toHaveLength(0);
  });
});

describe('P0 — sửa: một bản dự án đang mở', () => {
  for (const [ten, dau] of [['clip đơn', () => duAnMoi(DAI)], ['multicam 2 góc', duAnMulticam]] as const) {
    it(`${ten}: đoạn 0–5 (5 sao) ở xem nguồn ⇒ trình dựng thấy ngay, lọc 3 sao cắt được; undo/redo; lưu/mở lại`, async () => {
      const dia = taoDia();
      const { td, thucHien } = taoTrinhDung(dau(), dia);
      huy.push(dangKyDuAnMo({ mucId: MUC, lay: () => td.ls.hienTai, chay: (l, k) => thucHien(l, k ?? null) }));
      thucHien(NHIP);
      // Màn xem nguồn mở ⇒ nhận CHÍNH bản của trình dựng (không đọc đĩa).
      const banNguon = await napDuAnNguon(MUC, async () => { throw new Error('không được đọc đĩa'); });
      expect(banNguon).toBe(td.ls.hienTai);
      const r1 = await chayLenhNguon(MUC, { loai: 'themDoanCon', a: 0, b: 5 }, banNguon, DAI, async () => { throw new Error('không được ghi đĩa'); });
      expect(r1.quaTrinhDung).toBe(true);
      const id = r1.duAn.doanCon[0].id;
      const r2 = await chayLenhNguon(MUC, { loai: 'suaDoanCon', id, sao: 5 } as Lenh, r1.duAn, DAI, async () => ({ ok: true }));
      expect(r2.loi).toBeUndefined();
      expect(td.ls.hienTai.doanCon).toEqual([expect.objectContaining({ a: 0, b: 5, sao: 5 })]);
      // Về Dựng: lọc 3 sao (5 ≥ 3) ⇒ rải clip theo nhịp.
      const truocCat = td.ls.hienTai;
      const kq = thucHien({ loai: 'catTheoNhip', saoToiThieu: 3 });
      expect(kq.loi).toBeUndefined();
      expect(td.ls.hienTai.chuoi.length).toBeGreaterThan(1);
      for (const c of td.ls.hienTai.chuoi) { expect(c.a).toBeGreaterThanOrEqual(0); expect(c.b).toBeLessThanOrEqual(5.01); }
      if (ten === 'multicam 2 góc') expect(td.ls.hienTai.multicam?.goc).toHaveLength(2);
      // Lưu/mở lại giữ đoạn con + chuỗi mới.
      const mo = dia.moLai(MUC);
      expect(mo.doanCon).toEqual(td.ls.hienTai.doanCon);
      expect(mo.chuoi.length).toBe(td.ls.hienTai.chuoi.length);
      // Undo một bước ⇒ đúng trước khi cắt (đoạn con còn); redo ⇒ cắt lại.
      td.ls = hoanTac(td.ls);
      expect(td.ls.hienTai).toBe(truocCat);
      expect(td.ls.hienTai.doanCon).toHaveLength(1);
      td.ls = lamLai(td.ls);
      expect(td.ls.hienTai.chuoi.length).toBeGreaterThan(1);
    });
  }

  it('chuỗi lệnh từ xem nguồn (đưa khúc vào bản dựng) gộp MỘT bước ⌘Z; lỗi giữa chuỗi không để lại nửa chừng', async () => {
    const dia = taoDia();
    const { td, thucHien } = taoTrinhDung(duAnMoi(DAI), dia);
    huy.push(dangKyDuAnMo({ mucId: MUC, lay: () => td.ls.hienTai, chay: (l, k) => thucHien(l, k ?? null) }));
    const d0 = td.ls.hienTai;
    const r = await chayLenhNguon(MUC, [{ loai: 'chenDoan', a: 2, b: 6, t: DAI }, { loai: 'xoaClip', id: 'c1' }], d0, DAI, async () => ({ ok: true }));
    expect(r.loi).toBeUndefined();
    expect(td.ls.hienTai.chuoi).toHaveLength(1);
    expect(td.ls.truoc).toHaveLength(1);
    expect(hoanTac(td.ls).hienTai).toBe(d0);
    const x = await chayLenhNguon(MUC, [{ loai: 'themDanhDau', t: 1 }, { loai: 'xoaClip', id: 'khong-co' }], td.ls.hienTai, DAI, async () => ({ ok: true }));
    expect(x.loi).toMatch(/Không có clip/);
    expect(td.ls.hienTai.danhDau).toHaveLength(0);
  });

  it('không có trình dựng mở mục ⇒ đọc/ghi đĩa như cũ', async () => {
    const dia = taoDia();
    const d = await napDuAnNguon(MUC, dia.doc);
    const r = await chayLenhNguon(MUC, { loai: 'themDoanCon', a: 0, b: 5, sao: 3 }, d, DAI, dia.ghi);
    expect(r.quaTrinhDung).toBe(false);
    expect(dia.moLai(MUC).doanCon).toHaveLength(1);
  });

  it('huỷ đăng ký (đóng trình dựng) ⇒ không còn đi qua bản cũ', async () => {
    const dia = taoDia();
    const { td, thucHien } = taoTrinhDung(duAnMoi(DAI), dia);
    const h = dangKyDuAnMo({ mucId: MUC, lay: () => td.ls.hienTai, chay: (l, k) => thucHien(l, k ?? null) });
    h();
    const r = await chayLenhNguon(MUC, { loai: 'themDoanCon', a: 0, b: 5 }, duAnMoi(DAI), DAI, dia.ghi);
    expect(r.quaTrinhDung).toBe(false);
  });
});
