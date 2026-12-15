/**
 * API MÁY NHẮC CHỮ cho phần khác của renderer (trang Quay của I1, Trợ lý…). Mọi thứ đi qua `cau()` ⇒ main
 * (`main/nhacChu.ts`). Ví dụ trang Quay:
 *
 *   import { nhacChu } from '../nhacChu/api';
 *   await nhacChu.mo();                                  // mở cửa sổ nhắc sát camera (kịch bản gần nhất)
 *   await nhacChu.datKichBan('Hello everyone…', 'Bài 3'); // hoặc nạp kịch bản mới
 *   const t0 = await nhacChu.datLaiMoc();                // lúc bấm Ghi ⇒ mốc câu tính từ đây
 *   const bo = nhacChu.nghe((s) => console.log(s.cauHienTai, s.dangChay));
 *   …dừng ghi…  const moc = await nhacChu.mocCau(t0);   // [{ cau, chu, giay }] — câu nào bắt đầu ở giây thứ mấy của bản ghi
 *
 * Nút có sẵn để gắn vào giao diện: `<NutNhacChu />` (NutNhacChu.tsx) — mở bảng điều khiển + cửa sổ nhắc.
 */
import { cau } from '../cauNoi';
import { docKichBan, type CaiDatNhacChu, type LenhNhacChu, type TrangThaiNhacChu } from '../../shared/nhacChu';

export interface MocCauGhi {
  /** Chỉ số câu (0-based). */
  cau: number;
  chu: string;
  /** Giây kể từ mốc `tuLuc` (lúc bắt đầu ghi). */
  giay: number;
}

export const nhacChu = {
  /** Mở (hoặc đưa lên) cửa sổ nhắc; truyền `kichBan` để nạp luôn. */
  async mo(o?: { kichBan?: string; tieuDe?: string; caiDat?: Partial<CaiDatNhacChu> }): Promise<{ ok: boolean; loi?: string }> {
    if (o?.kichBan) {
      const r = await cau().nhacChuKichBan(o.kichBan, o.tieuDe);
      if (!r.ok) return r;
    }
    if (o?.caiDat) await cau().nhacChuCaiDat(o.caiDat);
    return cau().nhacChuMo();
  },
  dong: (): Promise<void> => cau().nhacChuDong(),
  datKichBan: (chu: string, tieuDe?: string) => cau().nhacChuKichBan(chu, tieuDe),
  caiDat: (c: Partial<CaiDatNhacChu>) => cau().nhacChuCaiDat(c),
  trangThai: (): Promise<TrangThaiNhacChu> => cau().nhacChuTrangThai(),
  /** Theo dõi trạng thái (câu đang đọc, chạy/dừng, cửa sổ mở/đóng…). Trả hàm huỷ. */
  nghe: (cb: (s: TrangThaiNhacChu) => void): (() => void) => cau().onNhacChuDoi(cb),
  lenh: (l: LenhNhacChu): Promise<void> => cau().nhacChuLenh(l),
  chay: (): Promise<void> => cau().nhacChuLenh({ loai: 'chay' }),
  dung: (): Promise<void> => cau().nhacChuLenh({ loai: 'dung' }),
  denCau: (i: number): Promise<void> => cau().nhacChuLenh({ loai: 'cau', cau: i }),
  /** Xoá mốc cũ, bắt đầu đếm từ bây giờ (gọi lúc bắt đầu ghi). Trả epoch ms của mốc. */
  async datLaiMoc(): Promise<number> {
    await cau().nhacChuLenh({ loai: 'datLaiMoc' });
    return (await cau().nhacChuTrangThai()).mocTu;
  },
  /** Mốc câu kể từ `tuLuc` (epoch ms, thường = giá trị `datLaiMoc` trả) — để dựng có mốc câu. */
  async mocCau(tuLuc?: number): Promise<MocCauGhi[]> {
    const s = await cau().nhacChuTrangThai();
    const t0 = tuLuc ?? s.mocTu;
    const kb = s.kichBan ? docKichBan(s.kichBan.chu) : null;
    const ra: MocCauGhi[] = [];
    for (const m of s.moc) {
      if (m.luc < t0) continue;
      const truoc = ra[ra.length - 1];
      if (truoc && truoc.cau === m.cau) continue;
      ra.push({ cau: m.cau, chu: kb?.cau[m.cau]?.chu ?? '', giay: Math.round((m.luc - t0) / 10) / 100 });
    }
    return ra;
  },
};
