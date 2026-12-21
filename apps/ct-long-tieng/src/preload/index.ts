/**
 * Preload — cầu DUY NHẤT giữa renderer và main. Phơi `window.ctlt` (kiểu `CtltApi`), không phơi `ipcRenderer`.
 *
 * Tệp kéo thả: đường dẫn lấy bằng `webUtils.getPathForFile` NGAY TẠI ĐÂY (chỉ có với File thật từ đĩa) — renderer
 * không có cách nào đưa một đường dẫn tuỳ ý cho main.
 */
import { contextBridge, ipcRenderer, webUtils } from 'electron';
import type { TienDoQuay } from '../shared/quay';
import { KENH, type CtltApi, type TienDoXuat, type TrangThaiApp } from '../shared/ipc';
import type { LenhNhacChu, TrangThaiNhacChu } from '../shared/nhacChu';
import { apiDangBai } from './dangBai';

const goi = <T>(kenh: string, ...a: unknown[]) => ipcRenderer.invoke(kenh, ...a) as Promise<T>;

const api: CtltApi = {
  layTrangThai: () => goi(KENH.layTrangThai),
  onCapNhat: (cb) => {
    const f = (_e: unknown, s: TrangThaiApp) => cb(s);
    ipcRenderer.on(KENH.capNhat, f);
    return () => { ipcRenderer.removeListener(KENH.capNhat, f); };
  },
  onMoTrinhPhat: (cb) => {
    const f = (_e: unknown, id: string) => cb(id);
    ipcRenderer.on(KENH.moTrinhPhat, f);
    return () => { ipcRenderer.removeListener(KENH.moTrinhPhat, f); };
  },
  ketNoi: (ma) => goi(KENH.ketNoi, ma),
  dangXuat: () => goi(KENH.dangXuat),
  moTrangWeb: () => goi(KENH.moTrangWeb),
  taoViecLink: (url, tc) => goi(KENH.taoViecLink, url, tc),
  chonTep: (tc) => goi(KENH.chonTep, tc),
  keoThaTep: (tep, tc) => {
    const ds: string[] = [];
    for (const f of Array.from(tep ?? []).slice(0, 50)) {
      try {
        const p = webUtils.getPathForFile(f);
        if (p) ds.push(p);
      } catch { /* không phải tệp trên đĩa */ }
    }
    return goi(KENH.taoViecTep, ds, tc);
  },
  huyViec: (id) => goi(KENH.huyViec, id),
  thuLai: (id) => goi(KENH.thuLai, id),
  taiTrenMay: (id) => goi(KENH.taiTrenMay, id),
  taiVe: (id) => goi(KENH.taiVe, id),
  moThuMucViec: (id) => goi(KENH.moThuMucViec, id),
  thuVien: () => goi(KENH.thuVien),
  moThuMucMuc: (id) => goi(KENH.moThuMucMuc, id),
  docPhuDe: (id, loai) => goi(KENH.docPhuDe, id, loai),
  docMocTu: (id) => goi(KENH.docMocTu, id),
  ghiPhuDe: (id, srt, tu) => goi(KENH.ghiPhuDe, id, srt, tu),
  luuCaiDat: (p) => goi(KENH.luuCaiDat, p),
  chonThuMucTai: () => goi(KENH.chonThuMucTai),
  moThuMucTai: () => goi(KENH.moThuMucTai),
  lamMoi: () => goi(KENH.lamMoi),
  dsNhac: () => goi(KENH.dsNhac),
  chonNhacTep: () => goi(KENH.chonNhacTep),
  nguoiDung: () => goi(KENH.nguoiDung),
  luuXem: (id, viTri, thoiLuong) => goi(KENH.luuXem, id, viTri, thoiLuong),
  datDaXem: (id, da) => goi(KENH.datDaXem, id, da),
  boSuuTap: (t) => goi(KENH.boSuuTap, t),
  anhNho: (id) => goi(KENH.anhNho, id),
  hienTep: (id, ten) => goi(KENH.hienTep, id, ten),
  nhapChon: () => goi(KENH.nhapChon),
  nhapTha: (tep) => {
    const ds: string[] = [];
    for (const f of Array.from(tep ?? []).slice(0, 50)) {
      try { const p = webUtils.getPathForFile(f); if (p) ds.push(p); } catch { /* không phải tệp trên đĩa */ }
    }
    return goi(KENH.nhapTha, ds);
  },
  docDuAn: (id) => goi(KENH.docDuAn, id),
  luuDuAn: (id, d) => goi(KENH.luuDuAn, id, d),
  chonAnhLop: (id) => goi(KENH.chonAnhLop, id),
  anhTuDuongDan: (id, p) => goi(KENH.anhTuDuongDan, id, p),
  docAnhLop: (id, tep) => goi(KENH.docAnhLop, id, tep),
  taoDoSau: (id, tep, cach) => goi(KENH.taoDoSau, id, tep, cach),
  xuatMo: (id, c) => goi(KENH.xuatMo, id, c),
  xuatStems: (id, d, vai) => goi(KENH.xuatStems, id, d, vai),
  xuatKhung: (ph, i, png) => goi(KENH.xuatKhung, ph, i, png),
  xuatCanhGL: (ph) => goi(KENH.xuatCanhGL, ph),
  xuatDocCanh: (ph, i, ben, k) => goi(KENH.xuatDocCanh, ph, i, ben, k),
  xuatKhungCanh: (ph, i, k, png) => goi(KENH.xuatKhungCanh, ph, i, k, png),
  xuatChay: (ph, ds, dsSau, hoa, maHoa, matNa) => goi(KENH.xuatChay, ph, ds, dsSau ?? [], hoa ?? [], maHoa ?? 'tu-dong', matNa ?? null),
  xuatHuy: (ph) => goi(KENH.xuatHuy, ph),
  tuLieu: (id, ban) => goi(KENH.tuLieu, id, ban),
  kho: () => goi(KENH.kho),
  khoTai: (id) => goi(KENH.khoTai, id),
  khoGiayPhep: () => goi(KENH.khoGiayPhep),
  nhip: (n) => goi(KENH.nhip, n),
  congCu: () => goi(KENH.congCu),
  congCuCai: (g) => goi(KENH.congCuCai, g),
  onCongCuDoi: (cb) => {
    const f = (_: unknown, t: Parameters<typeof cb>[0]) => cb(t);
    ipcRenderer.on(KENH.congCuDoi, f);
    return () => { ipcRenderer.removeListener(KENH.congCuDoi, f); };
  },
  moHinh: (doVenv) => goi(KENH.moHinh, !!doVenv),
  moHinhTai: (id) => goi(KENH.moHinhTai, id),
  moHinhHuy: (id) => goi(KENH.moHinhHuy, id),
  moHinhXoa: (id) => goi(KENH.moHinhXoa, id),
  onMoHinhDoi: (cb) => {
    const f = (_: unknown, t: Parameters<typeof cb>[0]) => cb(t);
    ipcRenderer.on(KENH.moHinhDoi, f);
    return () => { ipcRenderer.removeListener(KENH.moHinhDoi, f); };
  },
  tachNhac: (id, ban) => goi(KENH.tachNhac, id, ban),
  khoangLang: (id, ban, ds, ng, tt) => goi(KENH.khoangLang, id, ban, ds, ng, tt),
  tuDem: (id, ban, ds) => goi(KENH.tuDem, id, ban, ds),
  lamSachDo: (id, ban, nguon, doan) => goi(KENH.lamSachDo, id, ban, nguon, doan),
  lamSachNghe: (id, ban, nguon, a, b, ch, al, im) => goi(KENH.lamSachNghe, id, ban, nguon, a, b, ch, al, im ?? null),
  doAmKenh: (id, d, buoc) => goi(KENH.doAmKenh, id, d, buoc),
  chiMucAmKho: (loai, rels) => goi(KENH.chiMucAmKho, loai, rels),
  taoPhuDe: (id, nn) => goi(KENH.taoPhuDe, id, nn),
  bamLop: (id, d, lop) => goi(KENH.bamLop, id, d, lop),
  rotoChay: (id, d, ts) => goi(KENH.rotoChay, id, d, ts),
  rotoKhung: (id, r, tu, so) => goi(KENH.rotoKhung, id, r, tu, so),
  rotoXoa: (id, r) => goi(KENH.rotoXoa, id, r),
  bamMatNa: (id, d, ts) => goi(KENH.bamMatNa, id, d, ts),
  xoaVatChay: (id, d, ts) => goi(KENH.xoaVatChay, id, d, ts),
  xoaVatKhung: (id, x, tu, so) => goi(KENH.xoaVatKhung, id, x, tu, so),
  xoaVatXoa: (id, x) => goi(KENH.xoaVatXoa, id, x),
  catCanhClip: (id, d, c) => goi(KENH.catCanhClip, id, d, c),
  hinhAi: (id, d, viec, ts) => goi(KENH.hinhAi, id, d, viec, ts),
  troLyCo: () => goi(KENH.troLyCo),
  troLyHoi: (c, ph, tiep, m) => goi(KENH.troLyHoi, c, ph, tiep, m),
  troLyHuy: (ph) => goi(KENH.troLyHuy, ph),
  troLyMayChuCo: () => goi(KENH.troLyMayChuCo),
  troLyMayChuHoi: (c, ph, tiep) => goi(KENH.troLyMayChuHoi, c, ph, tiep),
  onTroLySuKien: (cb) => {
    const f = (_e: unknown, su: unknown) => cb(su);
    ipcRenderer.on(KENH.troLySuKien, f);
    return () => { ipcRenderer.removeListener(KENH.troLySuKien, f); };
  },
  onTroLyGoi: (cb) => {
    const f = (_e: unknown, id: string, ten: string, ts: unknown) => {
      void cb(ten, ts).then((kq) => goi(KENH.troLyTra, id, kq), (e: Error) => goi(KENH.troLyTra, id, { loi: e.message }));
    };
    ipcRenderer.on(KENH.troLyGoi, f);
    // Báo main "trình dựng đang phục vụ công cụ" (main đọc mục đang mở từ URL của khung) — Claude Code ngoài app nhờ
    // đó biết ngay chưa mở dự án thay vì đợi hết hạn công cụ.
    void goi(KENH.troLyDangMo, true).catch(() => undefined);
    return () => { ipcRenderer.removeListener(KENH.troLyGoi, f); void goi(KENH.troLyDangMo, false).catch(() => undefined); };
  },
  onBaoDung: (cb) => {
    const f = (_e: unknown, cau: unknown) => { if (typeof cau === 'string') cb(cau); };
    ipcRenderer.on(KENH.baoDung, f);
    return () => { ipcRenderer.removeListener(KENH.baoDung, f); };
  },
  onMoDung: (cb) => {
    const f = (_e: unknown, id: string) => cb(id);
    ipcRenderer.on(KENH.moDung, f);
    return () => { ipcRenderer.removeListener(KENH.moDung, f); };
  },
  mcpNgoaiTrangThai: () => goi(KENH.mcpNgoaiTrangThai),
  mcpNgoaiDat: (bat) => goi(KENH.mcpNgoaiDat, bat),
  tuDungTrangThai: () => goi(KENH.tuDungTrangThai),
  tuDungChay: (id, tc) => goi(KENH.tuDungChay, id, tc),
  tuDungHuy: (id) => goi(KENH.tuDungHuy, id),
  onTuDungDong: (cb) => {
    const f = (_e: unknown, id: string, d: string) => cb(id, d);
    ipcRenderer.on(KENH.tuDungDong, f);
    return () => { ipcRenderer.removeListener(KENH.tuDungDong, f); };
  },
  tuDungTep: (p, v) => goi(KENH.tuDungTep, p, v),
  brandDoc: () => goi(KENH.brandDoc),
  brandGhi: (b) => goi(KENH.brandGhi, b),
  brandChonLogo: () => goi(KENH.brandChonLogo),
  brandLogoVaoMuc: (id) => goi(KENH.brandLogoVaoMuc, id),
  brandMoThuMuc: () => goi(KENH.brandMoThuMuc),
  congThucDoc: () => goi(KENH.congThucDoc),
  congThucGhi: (ds) => goi(KENH.congThucGhi, ds),
  congThucXuat: () => goi(KENH.congThucXuat),
  congThucNhap: () => goi(KENH.congThucNhap),
  dangBai: apiDangBai,
  hangDemTrangThai: () => goi(KENH.hangDemTrangThai),
  hangDemDat: (o) => goi(KENH.hangDemDat, o),
  hangDemChayNgay: () => goi(KENH.hangDemChayNgay),
  hangDemMo: (noi) => goi(KENH.hangDemMo, noi),
  exHangNgayChay: (id, o) => goi(KENH.exHangNgayChay, id, o),
  theoDoi: (id, ng, ban, a, b, cd, vung) => goi(KENH.theoDoi, id, ng, ban, a, b, cd, vung),
  khungMau: (id, d, t, cd) => goi(KENH.khungMau, id, d, t, cd ?? 'mau'),
  giayXemKhung: (id, d, t) => goi(KENH.giayXemKhung, id, d, t),
  nuongMau: (m) => goi(KENH.nuongMau, m),
  tepJ7: (id, y) => goi(KENH.tepJ7, id, y),
  khoVaoMuc: (id, duong) => goi(KENH.khoVaoMuc, id, duong),
  khoVideoVaoThuVien: (id) => goi(KENH.khoVideoVaoThuVien, id),
  soatBanXuat: (id, ten) => goi(KENH.soatBanXuat, id, ten),
  goiDangBaiKhung: (id, ng, ban, tn, w, h, cx, cy, fx, fy) => goi(KENH.goiDangBaiKhung, id, ng, ban, tn, w, h, cx, cy, fx, fy),
  goiDangBaiGhi: (id, tep) => goi(KENH.goiDangBaiGhi, id, tep),
  goiDangBaiMo: (id) => goi(KENH.goiDangBaiMo, id),
  dongBoNguon: (id, a, b) => goi(KENH.dongBoNguon, id, a, b),
  deXuatDoc: (id) => goi(KENH.deXuatDoc, id),
  deXuatGhi: (id, d) => goi(KENH.deXuatGhi, id, d),
  viralTaoMuc: (id, h, c) => goi(KENH.viralTaoMuc, id, h, c),
  viralDoc: (id) => goi(KENH.viralDoc, id),
  viralGhi: (id, b) => goi(KENH.viralGhi, id, b),
  hieuVideo: (id, o) => goi(KENH.hieuVideo, id, o),
  tuKiemVision: (k, w, h) => goi(KENH.tuKiemVision, k, w, h),
  khungNhap: (id, d, t, phu) => goi(KENH.khungNhap, id, d, t, phu ?? {}),
  phongCachHoc: (y) => goi(KENH.phongCachHoc, y),
  phongCachDoc: () => goi(KENH.phongCachDoc),
  phongCachSua: (hd, k, ten) => goi(KENH.phongCachSua, hd, k, ten),
  phienBanLuu: (id, b) => goi(KENH.phienBanLuu, id, b),
  phienBanDs: (id) => goi(KENH.phienBanDs, id),
  phienBanDoc: (id, pb) => goi(KENH.phienBanDoc, id, pb),
  phienBanXoa: (id, muc) => goi(KENH.phienBanXoa, id, muc),
  nhapDuong: (duong) => goi(KENH.nhapDuong, duong),
  hocAnhDoc: (id) => goi(KENH.hocAnhDoc, id),
  hocAnhGhi: (id, d) => goi(KENH.hocAnhGhi, id, d),
  hocAnhTep: (id, ten, nd) => goi(KENH.hocAnhTep, id, ten, nd),
  hocAnhAsr: (id, tu, den) => goi(KENH.hocAnhAsr, id, tu, den),
  hocAnhAi: (viec, d, model) => goi(KENH.hocAnhAi, viec, d, model),
  onTuLieuDoi: (cb) => {
    const f = () => cb();
    ipcRenderer.on(KENH.tuLieuDoi, f);
    return () => { ipcRenderer.removeListener(KENH.tuLieuDoi, f); };
  },
  docConTro: (id) => goi(KENH.docConTro, id),
  dinhDangTieng: () => goi(KENH.dinhDangTieng),
  quayTrangThai: () => goi(KENH.quayTrangThai),
  quayXinQuyen: (loai) => goi(KENH.quayXinQuyen, loai),
  quayMoCaiDatQuyen: (loai) => goi(KENH.quayMoCaiDatQuyen, loai),
  quayNguon: () => goi(KENH.quayNguon),
  quayChonNguon: (id) => goi(KENH.quayChonNguon, id),
  quayMo: (o) => goi(KENH.quayMo, o),
  quayGhi: (phien, ranh, mau) => goi(KENH.quayGhi, phien, ranh, mau),
  quayMoc: (phien, su, o) => goi(KENH.quayMoc, phien, su, o),
  quayXong: (phien, o) => goi(KENH.quayXong, phien, o),
  quayHuy: (phien) => goi(KENH.quayHuy, phien),
  quayKhoiPhuc: (phien) => goi(KENH.quayKhoiPhuc, phien),
  quayPhimTat: (bat) => goi(KENH.quayPhimTat, bat),
  onQuayPhim: (cb) => {
    const f = (_e: unknown, phim: 'quay' | 'tam-dung') => cb(phim);
    ipcRenderer.on(KENH.quayPhim, f);
    return () => { ipcRenderer.removeListener(KENH.quayPhim, f); };
  },
  onQuayTienDo: (cb) => {
    const f = (_e: unknown, t: TienDoQuay) => cb(t);
    ipcRenderer.on(KENH.quayTienDo, f);
    return () => { ipcRenderer.removeListener(KENH.quayTienDo, f); };
  },
  nhacChuTrangThai: () => goi(KENH.nhacChuTrangThai),
  nhacChuMo: () => goi(KENH.nhacChuMo),
  nhacChuDong: () => goi(KENH.nhacChuDong),
  nhacChuKichBan: (chu, td) => goi(KENH.nhacChuKichBan, chu, td),
  nhacChuCaiDat: (c) => goi(KENH.nhacChuCaiDat, c),
  nhacChuLenh: (l) => goi(KENH.nhacChuLenh, l),
  nhacChuMoTep: () => goi(KENH.nhacChuMoTep),
  nhacChuGanDay: (id, xoa) => goi(KENH.nhacChuGanDay, id, xoa === true),
  nhacChuViTri: (v) => goi(KENH.nhacChuViTri, v),
  nhacChuAm: (am) => goi(KENH.nhacChuAm, am),
  onNhacChuDoi: (cb) => {
    const f = (_e: unknown, s: TrangThaiNhacChu) => cb(s);
    ipcRenderer.on(KENH.nhacChuDoi, f);
    return () => { ipcRenderer.removeListener(KENH.nhacChuDoi, f); };
  },
  onNhacChuLenh: (cb) => {
    const f = (_e: unknown, l: LenhNhacChu) => cb(l);
    ipcRenderer.on(KENH.nhacChuLenhToi, f);
    return () => { ipcRenderer.removeListener(KENH.nhacChuLenhToi, f); };
  },
  onNhacChuNghe: (cb) => {
    const f = (_e: unknown, k: { chu: string; treMs: number; chepMs: number }) => cb(k);
    ipcRenderer.on(KENH.nhacChuNghe, f);
    return () => { ipcRenderer.removeListener(KENH.nhacChuNghe, f); };
  },
  onTienDoXuat: (cb) => {
    const f = (_e: unknown, t: TienDoXuat) => cb(t);
    ipcRenderer.on(KENH.xuatTienDo, f);
    return () => { ipcRenderer.removeListener(KENH.xuatTienDo, f); };
  },
};

contextBridge.exposeInMainWorld('ctlt', api);
