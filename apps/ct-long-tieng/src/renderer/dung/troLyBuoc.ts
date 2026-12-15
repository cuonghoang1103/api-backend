/**
 * Phần THUẦN của khung Trợ lý AI giao diện 0.4 (UI04-TROLY) — không React, không window ⇒ test bằng vitest:
 *  - CAU_BUOC: MỘT bảng tên công cụ MCP ⇒ câu tiếng Việt "đang làm gì" (thiếu tên ⇒ tên gọn, không vỡ).
 *  - Trạng thái một LƯỢT (câu hỏi ⇒ chuỗi bước công cụ ⇒ kết quả): bước nào xong / đang chạy / lỗi / bị dừng, tiến độ.
 *  - Hoàn tác THEO LƯỢT: chỉ khi bước ⌘Z cuối cùng là đúng của lượt đó và không xen sửa tay (xem kiemHoanTacLuot).
 *  - Vùng vừa sửa (nút "Xem chỗ sửa") và chip gợi ý theo ngữ cảnh dự án.
 */
import type { DuAn } from '../../shared/duAn';
import { batDauClip, tongDaiChuoi } from '../../shared/chuoi';

// ── Bảng tên bước ────────────────────────────────────────────────────────────

/** Tên công cụ (không tiền tố mcp__ctlt__) ⇒ câu "đang làm" ngắn, người dùng đọc là hiểu. */
export const CAU_BUOC: Record<string, string> = {
  // Lõi (tro-ly-mcp.cjs)
  doc_du_an: 'Đang đọc dự án', danh_sach_lenh: 'Đang xem danh sách lệnh', thuc_hien_lenh: 'Đang sửa bản dựng',
  doc_phu_de: 'Đang đọc phụ đề', doc_kho: 'Đang tìm trong kho', danh_sach_video: 'Đang xem thư viện',
  doc_loi_video: 'Đang nghe lời nói', tao_phu_de: 'Đang thêm phụ đề', xem_khung: 'Đang nhìn khung hình',
  cat_khoang_lang: 'Đang cắt đoạn lặng', cat_tu_dem: 'Đang cắt từ đệm (ờ, à)', mo_xuat: 'Đang mở hộp xuất',
  trang_thai_xuat: 'Đang xem tiến độ xuất', bat_nhip: 'Đang bắt nhịp nhạc', reframe_theo_nguoi: 'Đang đặt khung theo người',
  xoa_phong: 'Đang xoá phông', bam_vat: 'Đang bám theo vật', them_tu_kho: 'Đang thêm từ kho', tu_dung: 'Đang tự dựng',
  phu_de_dong: 'Đang làm phụ đề động', kieu_phu_de: 'Đang đổi kiểu phụ đề', sua_phu_de: 'Đang sửa phụ đề',
  tao_do_sau: 'Đang tạo chiều sâu', ap_mau_du_an: 'Đang áp mẫu dự án',
  hieu_video: 'Đang xem và nghe toàn bộ video', thao_tac: 'Đang thao tác trên bản dựng',
  tim_doan: 'Đang tìm đoạn theo nội dung',
  tu_kiem: 'Đang tự kiểm bản dựng',
  phong_cach: 'Đang học / áp phong cách mẫu',
  // Nhóm cong-cu/*.json
  sfx_tu_dong: 'Đang thêm âm thanh hiệu ứng', ducking: 'Đang hạ nhạc khi có giọng', chon_nhac: 'Đang chọn nhạc nền',
  doc_brand: 'Đang đọc bộ nhận diện', sua_brand: 'Đang sửa bộ nhận diện', ap_brand: 'Đang áp bộ nhận diện',
  danh_sach_cong_thuc: 'Đang xem công thức', chay_cong_thuc: 'Đang chạy công thức',
  velocity_theo_nhac: 'Đang đổi tốc độ theo nhạc', hieu_ung_tai: 'Đang thêm hiệu ứng tại chỗ', hieu_ung_creator: 'Đang thêm hiệu ứng creator',
  hang_dang_bai: 'Đang xếp hàng đăng bài', dong_bo_nguon: 'Đang đồng bộ tiếng các nguồn',
  chuan_bi_nguon: 'Đang chuẩn bị nguồn quay', de_xuat_dung: 'Đang lập bản đề xuất', dung_theo_de_xuat: 'Đang dựng theo đề xuất',
  hook_ab: 'Đang làm các phương án mở đầu', cho_xuat_xong: 'Đang chờ xuất xong',
  hang_dem: 'Đang xếp việc chạy đêm', ex_hang_ngay: 'Đang làm bài EX hằng ngày',
  bam_theo: 'Đang bám theo chủ thể', lam_net: 'Đang làm nét hình',
  them_hinh: 'Đang thêm hình', khoanh: 'Đang khoanh vùng', ve_dan: 'Đang vẽ mũi tên chỉ dẫn', bieu_thuc: 'Đang thêm biểu cảm',
  phu_de_song_ngu: 'Đang làm phụ đề song ngữ', danh_dau_tu: 'Đang đánh dấu từ', xuat_tu_vung: 'Đang xuất từ vựng', cham_phat_am: 'Đang chấm phát âm',
  tim_cho_vap: 'Đang tìm chỗ nói vấp', ghi_nguon_du_an: 'Đang ghi nguồn tài nguyên', tai_kho: 'Đang tải tài nguyên',
  doc_khoi_vai: 'Đang đọc khối và vai', khoi_gop: 'Đang gộp thành khối', khoi_thao_tac: 'Đang sửa khối',
  vai_gan: 'Đang gán vai', vai_bat_tat: 'Đang bật tắt vai', xuat_stems: 'Đang xuất các rãnh tiếng',
  lam_sach_tieng: 'Đang làm sạch tiếng', doc_lam_sach: 'Đang đọc cài đặt làm sạch',
  xoa_doan: 'Đang xoá đoạn', chuyen_canh: 'Đang thêm chuyển cảnh', cat_theo_nhip: 'Đang cắt theo nhịp', tim_moc: 'Đang tìm mốc',
  doc_loi: 'Đang đọc lời nói', xoa_theo_loi: 'Đang cắt theo lời', bo_cau_quay_lai: 'Đang bỏ câu nói lại',
  doc_look: 'Đang đọc look', ap_look: 'Đang áp look điện ảnh',
  mat_na: 'Đang thêm mặt nạ', lam_mo_vung: 'Đang làm mờ vùng', roto: 'Đang tách chủ thể', bam_mat_na: 'Đang cho mặt nạ bám theo',
  lop_mau: 'Đang chỉnh màu', khop_mau: 'Đang khớp màu các clip', do_kinh: 'Đang đo màu',
  mixer: 'Đang chỉnh mixer', do_am: 'Đang đo âm lượng', trang_thai_mo_hinh: 'Đang xem mô hình AI',
  mau_motion: 'Đang thêm mẫu chuyển động', chu_dong_tu_loi: 'Đang làm chữ động từ lời', kieu_caption: 'Đang đổi kiểu caption',
  dan_lai_khung: 'Đang dàn lại khung',
  multicam_tao: 'Đang tạo multicam', multicam_chuyen: 'Đang chuyển góc máy', multicam_tu_dong: 'Đang tự chọn góc máy',
  nap_kich_ban_nhac_chu: 'Đang nạp kịch bản nhắc chữ', trang_thai_quay: 'Đang xem trạng thái quay',
  soat_ban_xuat: 'Đang soát bản xuất', sua_loi_soat: 'Đang sửa lỗi bản xuất', goi_dang_bai: 'Đang gói bài đăng',
  dat_hdri: 'Đang đặt ánh sáng 3D', toc_do: 'Đang đổi tốc độ', dong_bang: 'Đang dừng hình', chay_nguoc: 'Đang cho chạy ngược',
  tu_zoom_con_tro: 'Đang zoom theo con trỏ', trang_thai_app: 'Đang xem trạng thái app', danh_sach_muc: 'Đang xem thư viện',
  mo_du_an: 'Đang mở dự án', lam_viral: 'Đang làm bản viral',
};

/** Lệnh trong `thuc_hien_lenh` ⇒ câu cụ thể hơn (chỉ những lệnh hay gặp; còn lại dùng câu chung). */
const CAU_LENH: Record<string, string> = {
  themChu: 'Đang thêm chữ', themAnh: 'Đang thêm ảnh', themHinh: 'Đang thêm hình', suaLop: 'Đang sửa lớp', xoaLop: 'Đang xoá lớp',
  catTai: 'Đang cắt clip', catBoDoan: 'Đang cắt bỏ đoạn', xoaClip: 'Đang xoá clip', chuyenCanhTatCa: 'Đang thêm chuyển cảnh',
  themAmPhu: 'Đang thêm âm thanh', suaAmPhu: 'Đang chỉnh âm thanh', datMau: 'Đang chỉnh màu', datPhuDe: 'Đang chỉnh phụ đề',
  catKhoangLang: 'Đang cắt đoạn lặng', tocDo: 'Đang đổi tốc độ', datKhung: 'Đang đổi khung hình',
};

/** Tên gọn khi bảng không có: bỏ tiền tố MCP, "_" ⇒ khoảng trắng. */
export function tenGon(ten: string): string {
  return ten.replace(/^mcp__[a-z0-9]+__/i, '').replace(/_/g, ' ').trim() || 'bước';
}

/** Bước đã xong / lỗi / dừng: bỏ chữ "Đang" ("Đang cắt đoạn lặng" ⇒ "Cắt đoạn lặng"). */
export function cauDaXong(chu: string): string {
  const r = chu.replace(/^Đang\s+/, '');
  return r ? r[0].toUpperCase() + r.slice(1) : chu;
}

/**
 * Nhãn ngắn của một bước trong lịch sử chat: bảng tên cũ (0.3.x) nếu có, không thì câu tiếng Việt của CAU_BUOC ở dạng
 * đã xong ("Đang tự kiểm bản dựng" ⇒ "Tự kiểm bản dựng") — không bao giờ hiện tên lệnh thô kiểu "tu_kiem".
 */
export function nhanBuoc(ten: string, bangCu: Record<string, string> = {}): string {
  const ngan = ten.replace(/^mcp__ctlt__/, '');
  return bangCu[ngan] ?? cauDaXong(cauBuoc(ngan).chu);
}

/** Câu một bước công cụ (có thể kèm chi tiết JSON cho người muốn xem kỹ). */
export function cauBuoc(ten: string, input?: unknown): { chu: string; chiTiet?: string } {
  const ngan = ten.replace(/^mcp__ctlt__/, '');
  const chu = CAU_BUOC[ngan];
  if (!chu) return { chu: tenGon(ten) };
  if (ngan === 'thuc_hien_lenh') {
    const l = (input as { lenh?: unknown } | null | undefined)?.lenh;
    const ds = (Array.isArray(l) ? l : [l]).map((x) => (x as { loai?: unknown } | null)?.loai).filter((x): x is string => typeof x === 'string');
    const rieng = ds.length === 1 ? CAU_LENH[ds[0]] : undefined;
    return { chu: rieng ?? (ds.length > 1 ? `${chu} (${ds.length} lệnh)` : chu), ...(l !== undefined ? { chiTiet: JSON.stringify(l, null, 1).slice(0, 3000) } : {}) };
  }
  return { chu };
}

// ── Trạng thái lượt ──────────────────────────────────────────────────────────

export type TtBuoc = 'dang' | 'xong' | 'loi' | 'dung';
export interface BuocLuot { ten: string; chu: string; tt: TtBuoc; loi?: string }
export type KetQuaLuot = 'xong' | 'dung' | 'loi';

export interface LuotTroLy {
  id: string;
  /** Khoá gộp ⌘Z của lượt (`luot:…`). */
  khoa: string;
  /** Dự án ngay trước lượt (so tham chiếu với lịch sử). */
  truoc?: DuAn;
  /** Dự án lúc lượt kết thúc (để tính vùng vừa sửa). */
  sau?: DuAn;
  batDau: number;
  ketThuc?: number;
  buoc: BuocLuot[];
  /** Tổng số bước khi biết trước (công thức chạy thẳng). */
  tong?: number;
  ketQua?: KetQuaLuot;
  daHoan?: boolean;
  /** L4b: câu yêu cầu (lưu vào phiên bản) + mã phiên bản đã lưu khi lượt xong có đổi dự án (nút So sánh). */
  cau?: string;
  phienBan?: string;
}

export const luotMoi = (id: string, khoa: string, truoc: DuAn | undefined, luc: number, tong?: number): LuotTroLy =>
  ({ id, khoa, truoc, batDau: luc, buoc: [], ...(tong ? { tong } : {}) });

const xongBuocDang = (ds: BuocLuot[]): BuocLuot[] => ds.map((b) => (b.tt === 'dang' ? { ...b, tt: 'xong' as const } : b));

/** Bước mới bắt đầu: bước đang chạy trước đó coi như xong (công cụ chạy lần lượt). */
export function themBuocLuot(l: LuotTroLy, ten: string, input?: unknown, chu?: string): LuotTroLy {
  return { ...l, buoc: [...xongBuocDang(l.buoc), { ten, chu: chu ?? cauBuoc(ten, input).chu, tt: 'dang' }] };
}

/** Kết quả công cụ về (không lỗi) hoặc model viết chữ ⇒ bước đang chạy xong. */
export const xongBuocLuot = (l: LuotTroLy): LuotTroLy => (l.buoc.some((b) => b.tt === 'dang') ? { ...l, buoc: xongBuocDang(l.buoc) } : l);

/** Công cụ báo lỗi ⇒ bước đang chạy (hoặc bước cuối) thành lỗi. */
export function loiBuocLuot(l: LuotTroLy, loi: string): LuotTroLy {
  if (!l.buoc.length) return l;
  let i = l.buoc.findIndex((b) => b.tt === 'dang');
  if (i < 0) i = l.buoc.length - 1;
  return { ...l, buoc: l.buoc.map((b, j) => (j === i ? { ...b, tt: 'loi' as const, loi: loi.slice(0, 300) } : b)) };
}

/** Bước của công thức chạy thẳng (đã biết i/tong và kết quả ngay). */
export function buocCongThuc(l: LuotTroLy, nhan: string, ok: boolean, chu: string, tong: number): LuotTroLy {
  return { ...l, tong, buoc: [...xongBuocDang(l.buoc), { ten: nhan, chu: nhan, tt: ok ? 'xong' : 'loi', ...(ok ? {} : { loi: chu }) }] };
}

/** Kết thúc lượt: bước còn chạy ⇒ xong (lượt xong) / bị dừng (người dùng bấm Dừng) / lỗi. */
export function ketThucLuot(l: LuotTroLy, kq: KetQuaLuot, luc: number, sau?: DuAn): LuotTroLy {
  const tt: TtBuoc = kq === 'xong' ? 'xong' : kq === 'dung' ? 'dung' : 'loi';
  return { ...l, ketQua: kq, ketThuc: luc, ...(sau !== undefined ? { sau } : {}), buoc: l.buoc.map((b) => (b.tt === 'dang' ? { ...b, tt } : b)) };
}

export interface TienDo { i: number; n?: number; phanTram?: number; dangLam?: string }

/** Tiến độ hiển thị: bước i (đang chạy hoặc vừa xong) / n nếu biết, % khi biết n. */
export function tienDoLuot(l: LuotTroLy): TienDo {
  const dang = l.buoc.find((b) => b.tt === 'dang');
  const xong = l.buoc.filter((b) => b.tt !== 'dang').length;
  const i = dang ? xong + 1 : xong;
  const n = l.tong && l.tong >= i ? l.tong : undefined;
  return {
    i, ...(n ? { n, phanTram: Math.round((xong / n) * 100) } : {}),
    ...(dang ? { dangLam: dang.chu } : {}),
  };
}

export function chuTienDo(t: TienDo): string {
  if (!t.i) return 'Đang nghĩ…';
  return t.n ? `Bước ${t.i}/${t.n}` : `Bước ${t.i}`;
}

// ── Hoàn tác theo lượt ───────────────────────────────────────────────────────

/** Phần lịch sử ⌘Z cần để quyết định (khớp `LichSu` của shared/lenh.ts). */
export interface LichSuDoc { hienTai: DuAn; truoc: DuAn[]; gop: { khoa: string } | null }

export type KiemHoan = { ok: true } | { ok: false; ly: 'khong-lich-su' | 'khong-doi' | 'da-hoan' | 'sua-sau' | 'xen-tay'; chu: string };

/**
 * Hoàn tác MỘT lượt chỉ an toàn khi bước ⌘Z cuối cùng là TRỌN của lượt đó:
 *  - `gop.khoa === luot.khoa`: bước cuối do lệnh mang khoá lượt tạo (mọi lệnh gộp vào một bước phải cùng khoá ⇒ không
 *    có lệnh tay nào trong bước đó); có sửa / ⌘Z / ⇧⌘Z sau lượt thì khoá gộp đổi ⇒ từ chối.
 *  - bước trước đó = đúng dự án lúc lượt bắt đầu: nếu người dùng sửa tay GIỮA lượt, lượt bị tách làm nhiều bước ⇒ từ
 *    chối (không gỡ nhầm sửa tay xen giữa, cũng không gỡ nửa vời).
 * (Ducking tự động K5 thay `hienTai` mà giữ khoá ⇒ được gỡ cùng lượt — nó sinh ra từ chính thay đổi của lượt.)
 */
export function kiemHoanTacLuot(ls: LichSuDoc | null | undefined, l: Pick<LuotTroLy, 'khoa' | 'truoc' | 'daHoan'>): KiemHoan {
  if (l.daHoan) return { ok: false, ly: 'da-hoan', chu: 'Lượt này đã hoàn tác.' };
  if (!ls || l.truoc === undefined) return { ok: false, ly: 'khong-lich-su', chu: 'Trình dựng chưa sẵn sàng.' };
  if (ls.hienTai === l.truoc) return { ok: false, ly: 'khong-doi', chu: 'Lượt này không đổi gì trên bản dựng.' };
  if (ls.gop?.khoa !== l.khoa) return { ok: false, ly: 'sua-sau', chu: 'Đã có thay đổi sau lượt này — dùng ⌘Z (Hoàn tác) nhiều lần để lùi về trước nó.' };
  if (ls.truoc[ls.truoc.length - 1] !== l.truoc) return { ok: false, ly: 'xen-tay', chu: 'Bạn đã sửa tay trong lúc trợ lý làm — không gỡ riêng lượt này được, dùng ⌘Z từng bước.' };
  return { ok: true };
}

// ── Vùng vừa sửa ─────────────────────────────────────────────────────────────

export interface VungSua { a: number; b: number; toanBai: boolean }

const giong = (x: unknown, y: unknown) => x === y || JSON.stringify(x) === JSON.stringify(y);

/** Đoạn thời gian (giây timeline) bị lượt sửa: lớp / âm / video phủ / clip đổi; chỉ đổi thứ toàn bài ⇒ cả bài. */
export function vungThayDoi(truoc: DuAn | undefined, sau: DuAn | undefined): VungSua | null {
  if (!truoc || !sau || truoc === sau) return null;
  let a = Infinity;
  let b = -Infinity;
  const gom = (x: number, y: number) => { if (Number.isFinite(x)) a = Math.min(a, x); if (Number.isFinite(y)) b = Math.max(b, y); };
  const soDs = <T extends { id: string }>(t: T[], s: T[], tg: (x: T) => [number, number]) => {
    const m = new Map(t.map((x) => [x.id, x]));
    for (const x of s) { const c = m.get(x.id); if (!c || !giong(c, x)) gom(...tg(x)); m.delete(x.id); }
    for (const c of m.values()) gom(...tg(c));
  };
  soDs(truoc.lop ?? [], sau.lop ?? [], (l) => [l.batDau, l.ketThuc]);
  soDs(truoc.amPhu ?? [], sau.amPhu ?? [], (x) => [x.batDau, x.ketThuc]);
  soDs(truoc.videoPhu ?? [], sau.videoPhu ?? [], (v) => [v.batDau, v.batDau + Math.max(0, v.b - v.a)]);
  // Rãnh chính: clip đầu tiên khác (theo vị trí) tới clip cuối cùng khác, tính trên chuỗi SAU.
  const ct = truoc.chuoi ?? [];
  const cs = sau.chuoi ?? [];
  if (!giong(ct, cs)) {
    let dau = 0;
    while (dau < ct.length && dau < cs.length && giong(ct[dau], cs[dau])) dau++;
    let cuoiT = ct.length - 1;
    let cuoiS = cs.length - 1;
    while (cuoiT >= dau && cuoiS >= dau && giong(ct[cuoiT], cs[cuoiS])) { cuoiT--; cuoiS--; }
    const moc = batDauClip(cs);
    const tong = tongDaiChuoi(cs);
    const x = dau < cs.length ? moc[dau] : tong;
    const y = cuoiS >= dau && cuoiS < cs.length ? moc[cuoiS] + (cuoiS + 1 < cs.length ? moc[cuoiS + 1] - moc[cuoiS] : tong - moc[cuoiS]) : x;
    gom(x, Math.max(x, y));
  }
  if (Number.isFinite(a)) return { a: Math.max(0, a), b: Math.max(a, b), toanBai: false };
  // Không đổi gì theo thời gian mà dự án vẫn khác ⇒ đổi thứ toàn bài (màu, look, phụ đề, âm thanh chung…).
  const khac = (Object.keys(sau) as Array<keyof DuAn>).some((k) => k !== 'capNhat' && !giong(truoc[k], sau[k]));
  return khac ? { a: 0, b: tongDaiChuoi(cs), toanBai: true } : null;
}

// ── Chip gợi ý theo ngữ cảnh ─────────────────────────────────────────────────

export interface ChipGoiY { nhan: string; cau: string }

/** Ba chip luôn có. */
export const CHIP_CO_DINH: ChipGoiY[] = [
  { nhan: 'Làm video TikTok 30s', cau: 'Làm bản TikTok 30 giây từ video này: giữ đoạn hay nhất, khung dọc 9:16, có phụ đề' },
  { nhan: 'Thêm phụ đề', cau: 'Thêm phụ đề tiếng Việt cho cả video, chữ dễ đọc trên điện thoại' },
  { nhan: 'Làm cho viral', cau: 'Làm cho video này viral hơn: hook 3 giây đầu mạnh, nhịp cắt nhanh, chữ lớn' },
];

export interface NguCanhChip { rong: boolean; coPhuDe: boolean; coNhac: boolean }

/** `coLoiPhuDe` = bản dựng đã có câu phụ đề (rãnh Phụ đề, đọc qua doc_phu_de) — chưa đốt vào hình vẫn tính là có. */
export function nguCanhChip(d: DuAn | null | undefined, coLoiPhuDe = false): NguCanhChip {
  if (!d) return { rong: true, coPhuDe: false, coNhac: false };
  return {
    rong: !d.chuoi?.length || tongDaiChuoi(d.chuoi) <= 0,
    coPhuDe: coLoiPhuDe || !!d.phuDe?.bat,
    coNhac: (d.amPhu ?? []).some((a) => a.kieu === 'nhac'),
  };
}

/** 3 chip cố định + 2–3 chip theo dự án (rỗng / đã có phụ đề / chưa có nhạc). */
export function chipTheoNguCanh(n: NguCanhChip): ChipGoiY[] {
  const them: ChipGoiY[] = [];
  if (n.rong) {
    them.push(
      { nhan: 'Lên ý tưởng video mới', cau: 'Gợi ý 3 ý tưởng video ngắn từ các clip trong thư viện, kèm hook mở đầu' },
      { nhan: 'Dựng nháp từ thư viện', cau: 'Chọn các clip hay trong thư viện và dựng một bản nháp 30 giây' },
    );
  } else {
    if (n.coPhuDe) them.push({ nhan: 'Phụ đề nảy từng từ', cau: 'Đổi phụ đề sang kiểu nảy từng từ, chữ to hơn một chút' });
    if (!n.coNhac) them.push({ nhan: 'Chèn nhạc nền nhẹ', cau: 'Chèn nhạc nền nhẹ nhàng từ kho, nhỏ hơn giọng nói' });
    else them.push({ nhan: 'Cắt theo nhịp nhạc', cau: 'Cắt chuyển cảnh khớp theo nhịp nhạc nền' });
    them.push({ nhan: 'Cắt đoạn lặng', cau: 'Cắt các đoạn lặng và từ đệm (ờ, à) cho gọn' });
  }
  return [...CHIP_CO_DINH, ...them.slice(0, 3)];
}

/** Giờ:phút nhỏ cạnh tin nhắn. */
export function gioPhut(luc: number | undefined): string {
  if (!luc) return '';
  const d = new Date(luc);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** "0:03" cho nút Xem chỗ sửa. */
export function mmss(s: number): string {
  const t = Math.max(0, Math.floor(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
}
