/**
 * K5 — lớp nối "âm thanh tự động" phía renderer, dùng chung cho công cụ Trợ lý (`congCu/amTuDong.ts`) và giao diện
 * (`AmThanhTuDong.tsx`): lấy chỉ mục phụ (đo ở main, cache), đo đoạn có lời của bản dựng, dựng lệnh. Máy chỉ đi qua `window.ctlt`.
 */
import type { CauTg, DuAn } from '../../shared/duAn';
import type { MucKho } from '../../shared/kho';
import type { Lenh } from '../../shared/lenh';
import { tongDaiChuoi } from '../../shared/chuoi';
import { deXuatSfx, doanLoiTuDoAm, gopDoanAm, type ChiMucSfx, type DeXuatSfx, type Doan, type TuyChonSfx } from '../../shared/amTuDong';
import { diemVaoRa, goiYNhac, phanTichVideo, type ChiMucNhac, type GoiYNhac, type LoaiVideo, type PhanTichVideo, type YeuCauNhac } from '../../shared/nhacMood';

const dem: { sfx: Record<string, ChiMucSfx> | null; nhac: Record<string, ChiMucNhac> | null } = { sfx: null, nhac: null };

/** Chỉ mục phụ SFX / nhạc (lần đầu main đo cả kho loại đó; sau lấy từ cache). Lỗi ⇒ {} (chọn theo độ dài kho + đỉnh ước lượng). */
export async function layChiMuc(loai: 'sfx'): Promise<Record<string, ChiMucSfx>>;
export async function layChiMuc(loai: 'nhac'): Promise<Record<string, ChiMucNhac>>;
export async function layChiMuc(loai: 'sfx' | 'nhac'): Promise<Record<string, ChiMucSfx | ChiMucNhac>> {
  const co = dem[loai];
  if (co && Object.keys(co).length) return co;
  const r = await window.ctlt.chiMucAmKho(loai);
  const x = r.ok && r.chiMuc ? r.chiMuc : {};
  if (loai === 'sfx') dem.sfx = x as Record<string, ChiMucSfx>; else dem.nhac = x as Record<string, ChiMucNhac>;
  return x;
}

/** Tệp kho chưa có trên máy mà có đường tải miễn phí ⇒ tải về trước (một lần mỗi tệp). */
export async function damBaoTep(kho: MucKho[], ids: string[]): Promise<string[]> {
  const loi: string[] = [];
  for (const id of [...new Set(ids)]) {
    const m = kho.find((x) => x.id === id);
    if (!m || m.coTep !== false) continue;
    if (!m.taiVe) { loi.push(m.tenVi); continue; }
    const r = await window.ctlt.khoTai(m.id);
    if (!r.ok) loi.push(m.tenVi);
  }
  return loi;
}

export async function deXuatSfxDuAn(duAn: DuAn, kho: MucKho[], tc: TuyChonSfx): Promise<DeXuatSfx[]> {
  return deXuatSfx(duAn, kho, await layChiMuc('sfx'), tc);
}

export const lenhSfx = (ds: DeXuatSfx[]): Lenh => ({
  loai: 'sfxTuDong',
  dat: ds.map((x) => ({ khoId: x.khoId, tep: x.tep, ten: x.ten, batDau: x.batDau, a: x.a, ketThuc: x.ketThuc, thoiLuongTep: x.thoiLuongTep, lufs: x.lufs, amLuong: x.amLuong, moVao: x.moVao })),
});

/**
 * Đoạn có lời của bản dựng: dựng riêng tiếng như bản xuất rồi đo độ to tức thời của kênh giọng mỗi 0,1 s (ebur128). Không đo được
 * (rãnh tắt, lỗi) ⇒ dùng câu phụ đề nếu có.
 */
export async function doDoanLoi(mucId: string, duAn: DuAn, cau: CauTg[] = []): Promise<{ doan: Doan[]; nguon: 'do-am' | 'phu-de' | 'khong'; loi?: string }> {
  if (duAn.amThanh.ranh !== 'tat') {
    // Chỉ cần kênh giọng ⇒ dựng không nhạc / SFX (nhanh hơn, và kênh giọng không phụ thuộc chúng).
    const r = await window.ctlt.doAmKenh(mucId, { ...duAn, amPhu: [] }, 0.1);
    const g = r.ok ? r.do?.kenh.giong : null;
    if (g?.theoGiay && g.buoc) return { doan: doanLoiTuDoAm(g.theoGiay, g.buoc), nguon: 'do-am' };
    if (!cau.length) return { doan: [], nguon: 'khong', loi: r.loi ?? 'Không đo được kênh giọng.' };
  }
  const doan = gopDoanAm(cau.filter((c) => c.ketThuc > c.batDau).map((c) => [c.batDau, c.ketThuc] as Doan), 0.3);
  return { doan, nguon: doan.length ? 'phu-de' : 'khong' };
}

export async function goiYNhacDuAn(duAn: DuAn, kho: MucKho[], cau: CauTg[], yc: YeuCauNhac & { loaiVideo?: LoaiVideo }): Promise<{ video: PhanTichVideo; goiY: GoiYNhac[]; chiMuc: Record<string, ChiMucNhac> }> {
  const chiMuc = await layChiMuc('nhac');
  const video = phanTichVideo(duAn, cau, yc.loaiVideo ?? null);
  return { video, goiY: goiYNhac(kho, chiMuc, video, yc), chiMuc };
}

/** Lệnh đặt một bài gợi ý: điểm vào = phách mạnh có khúc hay, mờ cuối hết đúng lúc video hết. */
export function lenhDatNhac(g: GoiYNhac, kho: MucKho[], chiMuc: Record<string, ChiMucNhac>, duAn: DuAn): { lenh: Lenh; ly: string } {
  const m = kho.find((x) => x.id === g.khoId);
  const tong = tongDaiChuoi(duAn.chuoi);
  const v = diemVaoRa(chiMuc[g.tep] ?? null, g.dai, tong);
  return {
    lenh: { loai: 'datNhacNen', khoId: g.khoId, tep: g.tep, ten: g.ten, thoiLuongTep: g.dai, lufs: typeof m?.doLonLUFS === 'number' ? m.doLonLUFS : null, a: v.a, batDau: v.batDau, ketThuc: v.ketThuc, moVao: v.moVao, moRa: v.moRa, lapLai: v.lapLai },
    ly: v.ly,
  };
}
