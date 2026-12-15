/**
 * CÔNG THỨC (chip bấm nhanh trên khung chat Trợ lý AI) — dữ liệu THUẦN, không đụng DOM / Electron.
 *
 * Một công thức = tên + mô tả + PROMPT gửi AI (đủ cụ thể, gọi đúng tên công cụ MCP hiện có) + tuỳ chọn CHUỖI CÔNG CỤ
 * chạy thẳng không cần AI (khi việc làm được bằng tham số cố định). Chạy thẳng hay qua AI đều là MỘT bước ⌘Z (khoá
 * lượt `luot:`). Công thức thiếu công cụ / thiếu dữ liệu ⇒ `kiemCongThuc` trả lý do để chip hiện mờ.
 *
 * "Công thức của tôi": người dùng lưu một yêu cầu đã gửi thành chip mới — lưu ở userData (main/congThuc.ts), xuất /
 * nhập tệp JSON có định dạng + phiên bản (`docGoiCongThuc`). App đề xuất lưu khi thấy một yêu cầu lặp lại (`nenGoiYLuu`).
 */

export type CheDoCongThuc = 'sua' | 'y-tuong' | 'dung-nhap' | 'hook';
export interface BuocCongThuc { cong: string; thamSo?: Record<string, unknown>; nhan?: string }
export interface DieuKienCongThuc {
  /** Cần phụ đề (mốc từng từ) của bản dựng. Thiếu ⇒ chuỗi chạy thẳng không dùng được; AI vẫn tự tạo được (tao_phu_de). */
  canPhuDe?: boolean;
  /** Cần nhạc nền: có sẵn trong dự án HOẶC kho có mục nhạc để AI chèn. */
  canNhac?: boolean;
  /** Loại kho cần có ít nhất một mục (vd video-stock cho b-roll). */
  canKho?: string;
  /** Bản dựng phải dài ít nhất chừng này giây. */
  toiThieuGiay?: number;
  /** Công cụ BẮT BUỘC (đủ hết). */
  congCu?: string[];
}
export interface CongThuc {
  id: string;
  ten: string;
  moTa: string;
  /** Lời gửi Trợ lý AI (không gồm tiền tố [CÔNG THỨC …] — `promptDayDu` thêm). */
  prompt: string;
  cheDo?: CheDoCongThuc;
  /** Chuỗi công cụ chạy thẳng (không cần AI). Bỏ trống ⇒ chỉ chạy qua AI. */
  buoc?: BuocCongThuc[];
  dieuKien?: DieuKienCongThuc;
  /** true = do người dùng lưu ("Công thức của tôi"). */
  cuaToi?: boolean;
  taoLuc?: number;
}

/** Công cụ "lõi" có trong switch của troLyCongCu.ts (công cụ mở rộng đọc từ sổ đăng ký congCu/index.ts lúc chạy). */
export const CONG_CU_LOI = [
  'doc_du_an', 'danh_sach_lenh', 'doc_phu_de', 'doc_kho', 'thuc_hien_lenh', 'danh_sach_video', 'doc_loi_video', 'tao_phu_de',
  'xem_khung', 'cat_khoang_lang', 'cat_tu_dem', 'mo_xuat', 'trang_thai_xuat', 'bat_nhip', 'reframe_theo_nguoi', 'xoa_phong',
  'bam_vat', 'them_tu_kho', 'phu_de_dong', 'kieu_phu_de', 'sua_phu_de', 'tao_do_sau', 'ap_mau_du_an', 'tu_dung',
] as const;

const KET = ' Không làm thêm việc ngoài công thức. Cuối cùng tóm tắt ≤ 4 dòng: đã làm gì (số chỗ / số giây / tên lớp), việc nào không làm được và vì sao.';

/** 12 công thức dựng sẵn — thứ tự = thứ tự chip. */
export const CONG_THUC_SAN: CongThuc[] = [
  {
    id: 'bo-ngap-ngung', ten: 'Bỏ ngập ngừng', moTa: 'Cắt từ đệm (ờ, à, ừm…) rồi cắt khoảng lặng dài > 0,8 s.',
    prompt: 'Bỏ ngập ngừng trong lời nói. (1) Nếu nguồn chưa có mốc từng từ thì tao_phu_de cho nguồn đó trước. (2) Gọi cat_tu_dem để cắt từ đệm và chỗ ậm ừ. (3) Gọi cat_khoang_lang { toiThieu: 0.8 } để cắt khoảng lặng dài.',
    buoc: [{ cong: 'cat_tu_dem', nhan: 'Cắt từ đệm' }, { cong: 'cat_khoang_lang', thamSo: { toiThieu: 0.8 }, nhan: 'Cắt khoảng lặng > 0,8 s' }],
    dieuKien: { canPhuDe: true, congCu: ['cat_tu_dem', 'cat_khoang_lang'] },
  },
  {
    id: 'phu-de-tiktok', ten: 'Phụ đề TikTok', moTa: 'Phụ đề động nảy từng từ, in hoa, có nền tối — kiểu TikTok/Reels.',
    prompt: 'Làm phụ đề kiểu TikTok. (1) Nếu chưa có phụ đề / mốc từng từ thì tao_phu_de trước. (2) Gọi phu_de_dong { kieu: "nay-tu", inHoa: true, nen: true }. (3) Nếu phụ đề đốt đang bật (doc_du_an › phuDe.bat) thì tắt bằng thuc_hien_lenh { loai: "datPhuDe", bat: false } để không trùng hai lớp chữ.',
    buoc: [{ cong: 'phu_de_dong', thamSo: { kieu: 'nay-tu', inHoa: true, nen: true }, nhan: 'Phụ đề động nảy từng từ' }],
    dieuKien: { canPhuDe: true, congCu: ['phu_de_dong'] },
  },
  {
    id: 'ban-doc-60s', ten: 'Bản dọc 60s', moTa: 'Rút còn ≤ 60 giây theo câu hay nhất, khung 9:16 theo người, xuất preset TikTok.',
    prompt: 'Làm bản dọc 9:16 dài ≤ 60 giây. (1) doc_du_an + doc_phu_de. (2) Nếu tổng dài > 60 s: chọn các câu hay nhất (giữ câu mở đầu gây tò mò), bỏ phần còn lại bằng thuc_hien_lenh catBoDoan, cắt đúng đầu / cuối câu, tổng ≤ 60 s. (3) reframe_theo_nguoi { khung: "9:16" } (không có người trong hình thì thuc_hien_lenh datKhung { khung: "9:16", cachVua: "nen-mo" }). (4) xem_khung 1 khung để kiểm bố cục. (5) mo_xuat { preset: "tiktok" } rồi báo tên tệp (trang_thai_xuat).',
    dieuKien: { congCu: ['thuc_hien_lenh', 'mo_xuat'] },
  },
  {
    id: 'cat-theo-nhip', ten: 'Cắt theo nhịp nhạc', moTa: 'Bắt nhịp nhạc nền, dời chỗ nối clip trúng beat, punch nhẹ trên phách mạnh.',
    prompt: 'Cắt theo nhịp nhạc. (1) doc_du_an — nếu chưa có nhạc nền thì doc_kho { loai: "nhac" } chọn bài hợp không khí rồi them_tu_kho { id } (nhạc nhỏ hơn giọng nói). (2) bat_nhip. (3) Nếu dự án có đoạn con thì thuc_hien_lenh catTheoNhip { moiN: 4 }; không thì dời mép clip (suaClip a/b) hoặc catTai để MỖI chỗ nối rơi đúng mốc nhịp gần nhất (mocNhip trong doc_du_an), không cắt giữa câu nói. (4) thuc_hien_lenh datHieuUngNhip { theo: "downbeat", punch: 0.3 }.',
    dieuKien: { canNhac: true, congCu: ['bat_nhip', 'thuc_hien_lenh'] },
  },
  {
    id: 'lam-sach-tieng', ten: 'Làm sạch tiếng', moTa: 'Đo tiếng thu, tự chọn mức khử ồn / khử vang / nén / EQ rồi áp vào dự án.',
    prompt: 'Làm sạch tiếng thu: gọi lam_sach_tieng { tu_de_xuat: true, nghe_thu: true } (đo + học hồ sơ ồn + nghe thử A/B + áp vào dự án), rồi bật chuẩn hoá −14 LUFS bằng thuc_hien_lenh datAmThanh { chuanHoa: true }. Báo số đo trước / sau.',
    buoc: [{ cong: 'lam_sach_tieng', thamSo: { tu_de_xuat: true, nghe_thu: false }, nhan: 'Làm sạch tiếng (tự đề xuất mức)' }],
    dieuKien: { congCu: ['lam_sach_tieng'] },
  },
  {
    id: 'look-dien-anh', ten: 'Look điện ảnh', moTa: 'Màu kiểu phim: tương phản nhẹ, ấm, bớt bão hoà, hạt phim, tối viền.',
    prompt: 'Áp look điện ảnh. Nếu có công cụ ap_look thì gọi ap_look với look kiểu phim (điện ảnh). Không có thì: doc_kho { loai: "lut", tim: "film" } chọn một LUT kiểu phim (teal-orange / film) rồi them_tu_kho { id, manh: 0.6 }; sau đó thuc_hien_lenh datMau { tuongPhan: 0.15, baoHoa: -0.1, nhietDo: 0.1, hat: 0.25, toiVien: 0.3 }. xem_khung 1 khung để kiểm da người không bị lệch màu.',
    buoc: [{ cong: 'thuc_hien_lenh', thamSo: { lenh: { loai: 'datMau', tuongPhan: 0.15, baoHoa: -0.1, nhietDo: 0.1, hat: 0.25, toiVien: 0.3 } }, nhan: 'Màu phim + hạt + tối viền' }],
    dieuKien: { congCu: ['thuc_hien_lenh'] },
  },
  {
    id: 'hook-3-giay', ten: 'Hook 3 giây', moTa: 'AI đề xuất 3 cách mở khác hẳn nhau, lưu để so trong app (chưa sửa timeline).',
    prompt: 'Hook 3 giây đầu: doc_du_an + doc_phu_de và xem_khung 2–3 khung, rồi đề xuất 3 cách mở KHÁC HẲN nhau (câu hook + cảnh mở lấy từ nguồn + chữ lớn ≤ 6 từ). Gọi hook_ab { phuongAn: [...], hanhDong: "luu" } để lưu cho người dùng so trong app — KHÔNG xuất, KHÔNG áp lên timeline.',
    cheDo: 'hook',
    dieuKien: { congCu: ['hook_ab'] },
  },
  {
    id: 'chen-b-roll', ten: 'Chèn b-roll', moTa: 'Tìm 2–4 chỗ nói về sự vật cụ thể, chèn video stock từ kho 2–4 s mỗi chỗ.',
    prompt: 'Chèn b-roll. (1) doc_phu_de (chưa có phụ đề thì tao_phu_de trước). (2) Chọn 2–4 câu nói về sự vật / khái niệm cụ thể (không chọn 3 giây đầu). (3) Mỗi câu: doc_kho { loai: "video-stock", tim: "<từ khoá tiếng Anh>" } rồi them_tu_kho { id, batDau, ketThuc } phủ 2–4 s đúng lúc câu đó. (4) ghi_nguon_du_an và báo đoạn ghi nguồn nếu có.',
    dieuKien: { canKho: 'video-stock', congCu: ['them_tu_kho', 'doc_kho'] },
  },
  {
    id: 'soat-truoc-dang', ten: 'Soát lỗi trước khi đăng', moTa: 'Soát bản xuất mới nhất (độ lớn, vùng an toàn, chính tả…) và tự sửa lỗi sửa được.',
    prompt: 'Soát trước khi đăng: soat_ban_xuat {} (chưa có bản xuất thì soat_ban_xuat { chiDuAn: true }); sua_loi_soat {} để sửa các lỗi sửa tự động được; soát thêm mảng "chu" xem chính tả, sửa bằng thuc_hien_lenh suaLop / sua_phu_de. Báo lỗi còn lại cần người dùng tự xem.',
    buoc: [{ cong: 'soat_ban_xuat', thamSo: { chiDuAn: true }, nhan: 'Soát dự án' }, { cong: 'sua_loi_soat', nhan: 'Sửa lỗi sửa được' }],
    dieuKien: { congCu: ['soat_ban_xuat', 'sua_loi_soat'] },
  },
  {
    id: 'goi-dang-bai', ten: 'Gói đăng bài', moTa: '3 tiêu đề, mô tả, hashtag, chương, thumbnail — ghi vào thư mục goi-dang-bai.',
    prompt: 'Làm gói đăng bài: goi_dang_bai { buoc: "du_lieu" }; đọc transcript + xem ảnh khung; viết 3 tiêu đề (≤ 70 ký tự, có từ khoá), mô tả 2–4 câu + lời kêu gọi, 8–12 hashtag, chương (≥ 3, mốc đầu 0); goi_dang_bai { buoc: "ghi", ... }. Dùng tài nguyên kho thì ghi_nguon_du_an và đưa đoạn ghi nguồn vào mô tả. Báo đường dẫn thư mục.',
    dieuKien: { congCu: ['goi_dang_bai'] },
  },
  {
    id: 'video-bai-giang', ten: 'Video bài giảng chuẩn', moTa: 'Mẫu bài giảng: cắt lặng, phụ đề song ngữ, giọng rõ, khung và chữ chuẩn.',
    prompt: 'Dựng video bài giảng chuẩn: nếu chưa có phụ đề thì tao_phu_de trước; ap_mau_du_an { mau: "bai-giang" }; rồi lam_sach_tieng { tu_de_xuat: true, nghe_thu: false }. xem_khung 1 khung để kiểm chữ không che nội dung.',
    buoc: [{ cong: 'ap_mau_du_an', thamSo: { mau: 'bai-giang' }, nhan: 'Mẫu dự án "bài giảng"' }],
    dieuKien: { congCu: ['ap_mau_du_an'] },
  },
  {
    id: 'reels-tu-video-dai', ten: 'Reels từ video dài', moTa: 'Chọn MỘT đoạn 30–60 s hay nhất, khung dọc theo người, phụ đề động (sửa thẳng bản dựng).',
    prompt: 'Làm Reels từ video dài. (1) doc_phu_de (chưa có thì tao_phu_de). (2) Chọn MỘT đoạn liền 30–60 s hay nhất, mở bằng câu gây tò mò, trọn ý; giữ đúng đoạn đó bằng thuc_hien_lenh catDauCuoi { dau, cuoi } (cắt đúng đầu / cuối câu). (3) reframe_theo_nguoi { khung: "9:16" }. (4) phu_de_dong { kieu: "nay-tu", inHoa: true, nen: true }. (5) xem_khung 1 khung để kiểm. KHÔNG xuất. Nêu lý do chọn đoạn.',
    dieuKien: { toiThieuGiay: 90, congCu: ['thuc_hien_lenh', 'phu_de_dong'] },
  },
];

/** Lời gửi AI đầy đủ của một công thức. */
export function promptDayDu(ct: Pick<CongThuc, 'ten' | 'prompt' | 'cuaToi'>): string {
  return ct.cuaToi ? ct.prompt : `[CÔNG THỨC "${ct.ten}"] ${ct.prompt}${KET}`;
}

// ── Kiểm chạy được không ──

export interface NguCanhKiem {
  /** Tên mọi công cụ đang có (lõi + sổ đăng ký). */
  congCu: ReadonlySet<string> | readonly string[];
  coPhuDe: boolean;
  coNhacDuAn: boolean;
  /** Số mục theo loại kho. */
  khoLoai: Readonly<Record<string, number>>;
  tongDai: number;
  /** Có bộ não AI (Claude Code / CuongMini) để chạy công thức qua AI. */
  coNao: boolean;
}
export interface KetQuaKiem { chay: boolean; cach: 'truc-tiep' | 'ai' | null; lyDo?: string }

const coTrong = (s: NguCanhKiem['congCu'], ten: string): boolean => (Array.isArray(s) ? s.includes(ten) : (s as ReadonlySet<string>).has(ten));

export function kiemCongThuc(ct: CongThuc, nc: NguCanhKiem): KetQuaKiem {
  const dk = ct.dieuKien ?? {};
  const thieu = (dk.congCu ?? []).filter((c) => !coTrong(nc.congCu, c));
  if (thieu.length) return { chay: false, cach: null, lyDo: `Bản app này chưa có công cụ ${thieu.join(', ')}.` };
  if (dk.toiThieuGiay && nc.tongDai < dk.toiThieuGiay) return { chay: false, cach: null, lyDo: `Bản dựng chỉ ${Math.round(nc.tongDai)} s — công thức cần video dài ≥ ${dk.toiThieuGiay} s.` };
  if (dk.canKho && !(nc.khoLoai[dk.canKho] > 0)) return { chay: false, cach: null, lyDo: `Kho chưa có mục ${dk.canKho === 'video-stock' ? 'video stock (b-roll)' : dk.canKho}.` };
  if (dk.canNhac && !nc.coNhacDuAn && !(nc.khoLoai['nhac-nen'] > 0)) return { chay: false, cach: null, lyDo: 'Dự án chưa có nhạc nền và kho không có mục nhạc nào.' };
  const thangDuoc = !!ct.buoc?.length && ct.buoc.every((b) => coTrong(nc.congCu, b.cong)) && (!dk.canPhuDe || nc.coPhuDe);
  if (thangDuoc) return { chay: true, cach: 'truc-tiep' };
  if (nc.coNao) return { chay: true, cach: 'ai' };
  if (dk.canPhuDe && !nc.coPhuDe && ct.buoc?.length) return { chay: false, cach: null, lyDo: 'Chưa có phụ đề — bấm "Tạo phụ đề tự động" ở thẻ Phụ đề trước (hoặc bật Trợ lý AI để nó tự tạo).' };
  return { chay: false, cach: null, lyDo: 'Cần Trợ lý AI (Claude Code trên máy hoặc CuongMini) để chạy công thức này.' };
}

// ── Tóm tắt kết quả một bước chạy thẳng ──

export function tomTatKetQua(kq: { ketQua?: unknown; loi?: string }): string {
  if (kq.loi) return kq.loi.slice(0, 200);
  const x = kq.ketQua;
  if (typeof x === 'string') return x.replace(/\s+/g, ' ').slice(0, 200);
  if (Array.isArray(x) && x.every((l) => l && typeof l === 'object' && 'loai' in l)) {
    const ds = x as Array<{ loai: string; ok?: boolean; loi?: string }>;
    const loi = ds.filter((l) => l.loi || l.ok === false);
    return `${ds.length - loi.length}/${ds.length} lệnh xong (${[...new Set(ds.map((l) => l.loai))].join(', ')})${loi.length ? ` — lỗi: ${loi.map((l) => l.loi ?? l.loai).join('; ')}` : ''}`.slice(0, 200);
  }
  if (x && typeof x === 'object') {
    const o = x as Record<string, unknown>;
    for (const k of ['tomTat', 'bao', 'thongBao', 'ketQua', 'goiY']) if (typeof o[k] === 'string') return (o[k] as string).slice(0, 200);
    if (Array.isArray(o.loi)) return `${o.loi.length} lỗi`;
    // Gọn cho người đọc: trường đơn ở cấp 1, rồi trường đơn của đối tượng con (vd cauHinh: khuOn manh, eq giang-bai).
    const don = (v: unknown): string | null => (typeof v === 'boolean' ? (v ? 'có' : 'không') : typeof v === 'number' ? String(Math.round(v * 100) / 100) : typeof v === 'string' && v.length <= 40 ? v : null);
    const phan: string[] = [];
    for (const [k, v] of Object.entries(o)) {
      const d = don(v);
      if (d !== null) phan.push(`${k} ${d}`);
      else if (v && typeof v === 'object' && !Array.isArray(v)) {
        const con = Object.entries(v as Record<string, unknown>).map(([k2, v2]) => [k2, don(v2)] as const).filter(([, d2]) => d2 !== null && d2 !== 'không').map(([k2, d2]) => `${k2} ${d2}`);
        if (con.length) phan.push(`${k}: ${con.join(', ')}`);
      }
    }
    return (phan.join(' · ') || JSON.stringify(x)).slice(0, 200);
  }
  return 'xong';
}

// ── Công thức của tôi: chuẩn hoá + tệp xuất / nhập ──

export const DINH_DANG_GOI = 'ct-studio-cong-thuc';
export const PHIEN_BAN_GOI = 1;
export const TOI_DA_CUA_TOI = 100;
const CHE_DO_HOP_LE: CheDoCongThuc[] = ['sua', 'y-tuong', 'dung-nhap', 'hook'];

export interface CongThucCuaToi { id: string; ten: string; prompt: string; cheDo: CheDoCongThuc; taoLuc: number }
export interface GoiCongThuc { dinhDang: typeof DINH_DANG_GOI; phienBan: number; xuatLuc?: string; congThuc: CongThucCuaToi[] }

const sach = (s: unknown, max: number): string => (typeof s === 'string' ? s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max) : '');

export function idMoi(): string { return `ct-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`; }

/** Một mục → công thức của tôi hợp lệ, hoặc null. */
export function chuanHoaMotCongThuc(x: unknown): CongThucCuaToi | null {
  if (!x || typeof x !== 'object') return null;
  const o = x as Record<string, unknown>;
  const ten = sach(o.ten, 40).replace(/\s+/g, ' ');
  const prompt = sach(o.prompt, 4000);
  if (!ten || !prompt) return null;
  const id = typeof o.id === 'string' && /^[A-Za-z0-9_-]{1,60}$/.test(o.id) ? o.id : idMoi();
  const cheDo = CHE_DO_HOP_LE.includes(o.cheDo as CheDoCongThuc) ? (o.cheDo as CheDoCongThuc) : 'sua';
  const taoLuc = typeof o.taoLuc === 'number' && Number.isFinite(o.taoLuc) && o.taoLuc > 0 ? Math.floor(o.taoLuc) : Date.now();
  return { id, ten, prompt, cheDo, taoLuc };
}

/** Danh sách công thức của tôi: bỏ mục hỏng, id trùng (giữ mục đầu), tối đa TOI_DA_CUA_TOI. */
export function chuanHoaDsCongThuc(x: unknown): CongThucCuaToi[] {
  const ds: CongThucCuaToi[] = [];
  const daCo = new Set<string>();
  for (const m of Array.isArray(x) ? x : []) {
    const c = chuanHoaMotCongThuc(m);
    if (!c) continue;
    if (daCo.has(c.id)) c.id = idMoi();
    daCo.add(c.id);
    ds.push(c);
    if (ds.length >= TOI_DA_CUA_TOI) break;
  }
  return ds;
}

export function taoGoiCongThuc(ds: CongThucCuaToi[], luc = new Date()): GoiCongThuc {
  return { dinhDang: DINH_DANG_GOI, phienBan: PHIEN_BAN_GOI, xuatLuc: luc.toISOString(), congThuc: chuanHoaDsCongThuc(ds) };
}

/** Đọc tệp xuất (chuỗi JSON hoặc đối tượng đã parse): kiểm định dạng + phiên bản. */
export function docGoiCongThuc(v: unknown): { ok: true; ds: CongThucCuaToi[]; boQua: number } | { ok: false; loi: string } {
  let o: unknown = v;
  if (typeof v === 'string') {
    try { o = JSON.parse(v); } catch { return { ok: false, loi: 'Tệp không phải JSON hợp lệ.' }; }
  }
  if (!o || typeof o !== 'object' || Array.isArray(o)) return { ok: false, loi: 'Tệp không phải gói công thức CT Studio.' };
  const g = o as Record<string, unknown>;
  if (g.dinhDang !== DINH_DANG_GOI) return { ok: false, loi: `Sai định dạng (cần "dinhDang": "${DINH_DANG_GOI}").` };
  if (typeof g.phienBan !== 'number' || !Number.isInteger(g.phienBan) || g.phienBan < 1) return { ok: false, loi: 'Thiếu hoặc sai "phienBan".' };
  if (g.phienBan > PHIEN_BAN_GOI) return { ok: false, loi: `Tệp từ bản app mới hơn (phiên bản ${g.phienBan}, app đọc được tới ${PHIEN_BAN_GOI}) — cập nhật app rồi nhập lại.` };
  if (!Array.isArray(g.congThuc)) return { ok: false, loi: 'Thiếu mảng "congThuc".' };
  const ds = chuanHoaDsCongThuc(g.congThuc);
  return { ok: true, ds, boQua: g.congThuc.length - ds.length };
}

/** Gộp công thức nhập vào danh sách đang có: trùng tên + prompt ⇒ bỏ; trùng tên khác prompt ⇒ đổi tên "… (2)". */
export function gopCongThuc(cu: CongThucCuaToi[], moi: CongThucCuaToi[]): { ds: CongThucCuaToi[]; them: number; trung: number } {
  const ds = [...cu];
  let them = 0;
  let trung = 0;
  for (const m of moi) {
    if (ds.length >= TOI_DA_CUA_TOI) break;
    if (ds.some((c) => c.ten === m.ten && c.prompt === m.prompt)) { trung++; continue; }
    let ten = m.ten;
    for (let i = 2; ds.some((c) => c.ten === ten); i++) ten = `${m.ten.slice(0, 34)} (${i})`;
    ds.push({ ...m, ten, id: ds.some((c) => c.id === m.id) ? idMoi() : m.id });
    them++;
  }
  return { ds, them, trung };
}

/** Đổi chỗ: đưa mục ở vị trí `tu` tới vị trí `den` (kéo thả). */
export function doiCho<T>(ds: readonly T[], tu: number, den: number): T[] {
  const r = [...ds];
  if (tu < 0 || tu >= r.length || den < 0 || den >= r.length || tu === den) return r;
  const [x] = r.splice(tu, 1);
  r.splice(den, 0, x);
  return r;
}

// ── So khớp mờ: đề xuất lưu yêu cầu lặp lại ──

export function boDauThuong(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase();
}
const TU_RONG = new Set(['cho', 'minh', 'toi', 'ban', 'nhe', 'nha', 'di', 'la', 'va', 'cua', 'voi', 'mot', 'cac', 'nhung', 'giup', 'hay', 'lam', 'the', 'thi', 'o', 'a', 'oi', 'nao', 'vao', 'ra', 'please']);
function tuKhoa(s: string): Set<string> {
  return new Set(boDauThuong(s).replace(/[^a-z0-9]+/g, ' ').split(' ').filter((w) => w.length > 1 && !TU_RONG.has(w)));
}

/** Độ giống 0..1 giữa hai yêu cầu (Jaccard trên từ khoá không dấu, bỏ từ rỗng; số khác nhau vẫn tính là giống). */
export function doGiong(a: string, b: string): number {
  const bo = (s: Set<string>) => new Set([...s].map((w) => (/^\d+$/.test(w) ? '#' : w)));
  const A = bo(tuKhoa(a));
  const B = bo(tuKhoa(b));
  if (!A.size || !B.size) return 0;
  let chung = 0;
  for (const w of A) if (B.has(w)) chung++;
  return chung / (A.size + B.size - chung);
}

/** Rất giống (≥ 0,85) thì 2 lần đã gợi ý; giống vừa (≥ 0,6) thì cần 3 lần. */
export const NGUONG_RAT_GIONG = 0.85;
export const NGUONG_GIONG = 0.6;

/**
 * Có nên hiện "Lưu thành công thức?" cho câu vừa gửi không. `lichSu` = các yêu cầu đã gửi TRƯỚC câu này (mới nhất cuối),
 * `daCo` = prompt của công thức của tôi + công thức dựng sẵn (đã lưu rồi thì thôi), `daBo` = câu người dùng đã bấm "Thôi".
 */
export function nenGoiYLuu(lichSu: readonly string[], cau: string, daCo: readonly string[], daBo: readonly string[] = []): boolean {
  if (tuKhoa(cau).size < 2) return false;
  if (daCo.some((p) => doGiong(p, cau) >= NGUONG_GIONG) || daBo.some((p) => doGiong(p, cau) >= NGUONG_GIONG)) return false;
  let ratGiong = 0;
  let giong = 0;
  for (const c of lichSu) {
    const d = doGiong(c, cau);
    if (d >= NGUONG_RAT_GIONG) ratGiong++;
    if (d >= NGUONG_GIONG) giong++;
  }
  return ratGiong >= 1 || giong >= 2;
}

/** Tên gợi ý cho công thức từ câu yêu cầu (≤ 40 ký tự, cắt ở ranh giới từ). */
export function tenGoiY(cau: string): string {
  const s = cau.replace(/\s+/g, ' ').trim().replace(/[.!?…]+$/, '');
  if (s.length <= 32) return s.charAt(0).toUpperCase() + s.slice(1);
  const cat = s.slice(0, 32);
  const i = cat.lastIndexOf(' ');
  return `${(i > 16 ? cat.slice(0, i) : cat).replace(/^./, (c) => c.toUpperCase())}…`;
}

/** Tìm công thức theo id hoặc tên (không dấu, khớp gần đúng). */
export function timCongThuc<T extends { id: string; ten: string }>(ds: readonly T[], ten: string): T | null {
  const k = boDauThuong(ten.trim());
  if (!k) return null;
  return ds.find((c) => c.id === ten.trim()) ?? ds.find((c) => boDauThuong(c.ten) === k)
    ?? ds.find((c) => boDauThuong(c.ten).includes(k) || k.includes(boDauThuong(c.ten))) ?? null;
}
