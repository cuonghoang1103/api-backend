/**
 * K5 — công cụ Trợ lý SOUND DESIGN TỰ ĐỘNG. Schema MCP: resources/mcp/cong-cu/am-tu-dong.json.
 *  - sfx_tu_dong  quét bản dựng ⇒ whoosh ở chuyển cảnh (đỉnh trùng điểm cắt), impact ở punch zoom / chữ to, riser trước khoảnh khắc
 *                 lớn, pop / click cho sticker / callout; chiDeXuat = chỉ trả danh sách để người dùng duyệt; chon = chỉ đặt những k đó.
 *  - ducking      đo đoạn có lời ⇒ keyframe hạ nhạc (muc, tanCong, nha) + hạ thêm khi có SFX lớn; tat = về kiểu cũ.
 *  - chon_nhac    phân tích video ⇒ 3 bài hợp (mood / năng lượng / BPM); chon = đặt bài đó với điểm vào ở phách mạnh + mờ cuối khớp video.
 * Mỗi lượt sửa = một bước ⌘Z (gộp trong lượt Trợ lý).
 */
import { TIEN_TO_LUOT } from '../../../shared/lenh';
import { tongDaiChuoi } from '../../../shared/chuoi';
import { DUCKING_MAC_DINH, chuanHoaDucking, doanSfxLon, laSfxTuDong, TEN_LOAI_SFX, type LoaiSfx, type MucDoSfx } from '../../../shared/amTuDong';
import { DS_MOOD, TEN_LOAI_VIDEO, TEN_MOOD, type LoaiVideo, type Mood } from '../../../shared/nhacMood';
import { layLuotGop } from '../troLyCongCu';
import { damBaoTep, deXuatSfxDuAn, doDoanLoi, goiYNhacDuAn, lenhDatNhac, lenhSfx } from '../amTuDongDung';
import type { XuLyCongCu } from './index';

const gopMoi = (ten: string) => layLuotGop() ?? `${TIEN_TO_LUOT}${ten}-${Date.now()}`;
const r2 = (x: number) => Math.round(x * 100) / 100;
const MUC_DO: Record<string, MucDoSfx> = { '1': 1, '2': 2, '3': 3, it: 1, vua: 2, nhieu: 3 };

const sfxTuDong: XuLyCongCu = async (o, n) => {
  if (o.xoa === true) {
    const co = n.duAn.amPhu.filter(laSfxTuDong).length;
    if (!co) return { ketQua: 'Không có SFX tự động nào để xoá.' };
    const k = n.thucHien({ loai: 'sfxTuDong', dat: [] }, gopMoi('sfx'));
    return k.loi ? { loi: k.loi } : { ketQua: `Đã xoá ${co} SFX tự động (SFX tự đặt giữ nguyên).` };
  }
  const mucDo = MUC_DO[String(o.mucDo ?? 2)] ?? 2;
  const loai = Array.isArray(o.loai) ? o.loai.filter((x): x is LoaiSfx => typeof x === 'string' && x in TEN_LOAI_SFX) : undefined;
  const ds = await deXuatSfxDuAn(n.duAn, n.kho, { mucDo, seed: typeof o.seed === 'number' ? o.seed : 1, amLuong: typeof o.amLuong === 'number' ? o.amLuong : 1, loai });
  if (!ds.length) return { ketQua: 'Không thấy chỗ nào cần SFX (chưa có chuyển cảnh whip/zoom/trượt, punch zoom, chữ to, sticker hay callout) — hoặc kho thiếu SFX hợp.' };
  const tomTat = (x: typeof ds[number]) => ({ k: x.k, loai: x.loai, t: x.t, ly: x.ly, tep: x.ten, batDau: x.batDau, amLuong: x.amLuong });
  const dem = Object.fromEntries(Object.keys(TEN_LOAI_SFX).map((l) => [l, ds.filter((x) => x.loai === l).length]).filter(([, v]) => v));
  if (o.chiDeXuat === true) {
    return { ketQua: { chiDeXuat: true, mucDo, seed: o.seed ?? 1, soLuong: ds.length, theoLoai: dem, deXuat: ds.map(tomTat), goiY: 'Cho người dùng duyệt; đặt bằng sfx_tu_dong {chon: [k…]} (cùng mucDo + seed), hoặc {} để đặt hết. Seed khác = biến thể khác.' } };
  }
  const chon = Array.isArray(o.chon) ? new Set(o.chon.filter((x): x is number => typeof x === 'number')) : null;
  const dat = chon ? ds.filter((x) => chon.has(x.k)) : ds;
  if (!dat.length) return { loi: 'chon không khớp đề xuất nào — gọi lại với chiDeXuat: true (cùng mucDo + seed) để xem số k.' };
  const thieu = await damBaoTep(n.kho, dat.map((x) => x.khoId));
  const k = n.thucHien(lenhSfx(dat), gopMoi('sfx'));
  if (k.loi) return { loi: k.loi };
  return {
    ketQua: {
      daDat: dat.length, theoLoai: Object.fromEntries(Object.keys(dem).map((l) => [l, dat.filter((x) => x.loai === l).length])), dat: dat.map(tomTat),
      ...(thieu.length ? { canhBao: `Không tải được: ${thieu.join(', ')}` } : {}),
      ghiChu: 'Đỉnh âm của từng SFX căn trùng điểm cắt / lúc chữ hiện; vào kênh "Hiệu ứng" của mixer. Chạy lại = thay bộ SFX tự động cũ (SFX tự đặt giữ nguyên). Nên gọi ducking sau đó để nhạc hạ thêm dưới SFX lớn.',
    },
  };
};

const ducking: XuLyCongCu = async (o, n) => {
  if (!n.duAn.amPhu.some((a) => a.kieu !== 'sfx')) return { loi: 'Dự án chưa có nhạc nền — thêm bằng chon_nhac hoặc them_tu_kho {loai: "nhac"} trước.' };
  const gop = gopMoi('ducking');
  if (o.tat === true) {
    const k = n.thucHien({ loai: 'duckingNhac', tat: true }, gop);
    return k.loi ? { loi: k.loi } : { ketQua: 'Đã bỏ đường ducking tự động (keyframe tay giữ nguyên), bật lại "nhạc lùi khi nói" kiểu cũ (sidechain).' };
  }
  const cfg = chuanHoaDucking({ ...DUCKING_MAC_DINH, ...o });
  const r = await doDoanLoi(n.mucId, n.duAn, n.cauVi);
  if (!r.doan.length) return { loi: r.loi ?? 'Không thấy đoạn có lời nào trong bản dựng.' };
  const k = n.thucHien({ loai: 'duckingNhac', loi: r.doan, ...cfg }, gop);
  if (k.loi) return { loi: k.loi };
  const tong = tongDaiChuoi(n.duAn.chuoi);
  const giay = r.doan.reduce((s, x) => s + x[1] - x[0], 0);
  return {
    ketQua: {
      cauHinh: cfg, doanLoi: r.doan.length, giayCoLoi: r2(giay), tiLeLoi: r2(giay / Math.max(1, tong)), nguonDo: r.nguon === 'do-am' ? 'đo độ to kênh giọng (ebur128, 0,1 s)' : 'câu phụ đề',
      sfxLon: doanSfxLon(k.duAn ?? n.duAn).length, mau: r.doan.slice(0, 8).map((x) => [r2(x[0]), r2(x[1])]),
      ghiChu: `Nhạc hạ ${cfg.muc} dB khi có lời (xuống xong đúng lúc lời bắt đầu, dốc ${cfg.tanCong} ms; trả lên trong ${cfg.nha} ms), hạ thêm ${cfg.sfx} dB dưới SFX lớn. Xem trước và bản xuất đọc cùng đường keyframe. Từ giờ sửa clip / dời nhạc / thêm SFX ⇒ app tự dựng lại ducking (0,8 s sau thay đổi cuối, gộp vào bước ⌘Z đó) — không cần gọi lại; tat: true để tắt.`,
    },
  };
};

const chonNhac: XuLyCongCu = async (o, n) => {
  const mood = (Array.isArray(o.mood) ? o.mood : typeof o.mood === 'string' ? [o.mood] : []).filter((x): x is Mood => typeof x === 'string' && (DS_MOOD as string[]).includes(x));
  const loaiVideo = typeof o.loaiVideo === 'string' && o.loaiVideo in TEN_LOAI_VIDEO ? o.loaiVideo as LoaiVideo : undefined;
  const { video, goiY, chiMuc } = await goiYNhacDuAn(n.duAn, n.kho, n.cauVi, { mood, nangLuong: typeof o.nangLuong === 'number' ? o.nangLuong : undefined, loaiVideo, seed: typeof o.seed === 'number' ? o.seed : 1 });
  if (!goiY.length) return { loi: 'Kho không có nhạc nền dùng được trên máy này.' };
  const tomVideo = { tong: video.tong, catMoiPhut: video.catMoiPhut, tiLeLoi: video.tiLeLoi, tuMoiPhut: video.tuMoiPhut, loai: `${TEN_LOAI_VIDEO[video.loai]}${video.doanLoai ? ' (đoán)' : ''}`, muonMood: video.mood.map((x) => TEN_MOOD[x]), muonNangLuong: video.nangLuong, muonBpm: video.bpm };
  const ds = goiY.map((g, i) => ({ so: i + 1, ten: g.ten, tep: g.tep, ly: g.ly.join(' · '), giayPhep: g.giayPhep, ...(g.ghiNguon ? { ghiNguon: g.ghiNguon } : {}) }));
  const chon = typeof o.chon === 'number' ? goiY[o.chon - 1] : typeof o.chon === 'string' ? goiY.find((g) => g.tep === o.chon || g.khoId === o.chon) : o.datNgay === true ? goiY[0] : undefined;
  if (!chon) return { ketQua: { video: tomVideo, goiY: ds, goiYTiep: 'Đưa 3 bài cho người dùng chọn rồi chon_nhac {chon: số} (cùng tham số) để đặt; datNgay: true = đặt bài 1.' } };
  const thieu = await damBaoTep(n.kho, [chon.khoId]);
  if (thieu.length) return { loi: `Không tải được "${chon.ten}".` };
  const { lenh, ly } = lenhDatNhac(chon, n.kho, chiMuc, n.duAn);
  const k = n.thucHien(lenh, gopMoi('nhac'));
  if (k.loi) return { loi: k.loi };
  return { ketQua: { daDat: chon.ten, idMoi: k.idMoi, cach: ly, giayPhep: chon.giayPhep, ...(chon.ghiNguon ? { ghiNguon: `${chon.ghiNguon} (tự ghi khi xuất / ghi_nguon_du_an)` } : {}), video: tomVideo, goiYTiep: 'Gọi ducking để nhạc hạ khi có lời.' } };
};

export const CONG_CU_AM_TU_DONG: Record<string, XuLyCongCu> = { sfx_tu_dong: sfxTuDong, ducking, chon_nhac: chonNhac };
