/**
 * Kho LÕI đóng gói trong app + kho NGOÀI trên máy (`~/Documents/ct-studio-kho`) + bản đã tải về — phần thuần, có test.
 *
 * - Kho lõi (`Resources/kho-loi/`, dựng bởi `_cong-cu/dong_goi_loi.py` của kho): chỉ mục `duocDongGoiVaoApp: true`,
 *   cùng schema + cùng đường dẫn tương đối như kho thật ⇒ dự án lưu đường dẫn kho chạy được với cả hai.
 * - Gộp theo `id`: trùng id ⇒ ưu tiên kho ngoài NẾU tệp của nó có thật, không thì lấy bản lõi.
 * - Mục không đóng gói có `taiVe` (URL tải thẳng, miễn phí) mà tệp chưa có ⇒ tải về thư mục dữ liệu app khi cần.
 */
import type { Clip, DuAn } from './duAn';
import { gomGhiNguon, type MucKho, type NguonKho } from './kho';
import { batDauClip } from './chuoi';
import { dungTai } from './toc';

export type GocKho = 'loi' | 'ngoai' | 'tai';

/**
 * Gộp danh sách mục của kho lõi và kho ngoài. `coTep(goc, m)` cho biết tệp chính của mục có thật ở gốc đó (mục
 * không có tệp — chuyển cảnh xfade — luôn coi là có). `daTai(m)` = bản tải về đã có trong thư mục dữ liệu app.
 */
export function gopHaiKho(
  loi: MucKho[],
  ngoai: MucKho[],
  coTep: (goc: GocKho, m: MucKho) => boolean,
): MucKho[] {
  const theoLoi = new Map(loi.map((m) => [m.id, m]));
  const ra: MucKho[] = [];
  const daCo = new Set<string>();
  for (const m of ngoai) {
    const l = theoLoi.get(m.id);
    const coNgoai = m.duongDan === null || coTep('ngoai', m);
    if (coNgoai) ra.push({ ...m, goc: 'ngoai', coTep: true });
    else if (l && (l.duongDan === null || coTep('loi', l))) ra.push({ ...l, goc: 'loi', coTep: true });
    else if (m.taiVe && coTep('tai', m)) ra.push({ ...m, goc: 'tai', coTep: true });
    else ra.push({ ...m, goc: 'ngoai', coTep: false });
    daCo.add(m.id);
  }
  for (const l of loi) {
    if (daCo.has(l.id)) continue;
    daCo.add(l.id);
    ra.push({ ...l, goc: 'loi', coTep: l.duongDan === null || coTep('loi', l) });
  }
  return ra;
}

/** Gộp bảng nguồn: kho ngoài thắng (mới hơn), kho lõi lấp chỗ trống. */
export const gopNguon = (loi: Record<string, NguonKho>, ngoai: Record<string, NguonKho>): Record<string, NguonKho> => ({ ...loi, ...ngoai });

/** Mục dùng được ngay (có tệp) — hoặc tải được về. Mục không tệp, không đường tải ⇒ ẩn khỏi lưới. */
export const dungDuoc = (m: MucKho): boolean => m.coTep !== false || !!m.taiVe;

/** Bộ "Meme & hài": hiệu ứng âm thanh có nhóm `meme-…` (quy ước của kho), hoặc thẻ `meme`. */
export const laMucMeme = (m: MucKho): boolean =>
  m.loai === 'hieu-ung-am-thanh' && (m.nhom.startsWith('meme-') || m.the.includes('meme'));

/** Tên nhóm meme cho người đọc: `meme-ken-buon` ⇒ "ken buon" — kho không có tên Việt riêng cho nhóm nên lấy thẻ đặc trưng. */
export const TEN_NHOM_MEME: Record<string, string> = {
  'meme-boom': 'Boom', 'meme-cuoi': 'Tiếng cười', 'meme-ngai': 'Ngại / im lặng', 'meme-ken-buon': 'Kèn buồn', 'meme-gameshow': 'Gameshow',
  'meme-trong': 'Trống', 'meme-airhorn': 'Còi hơi', 'meme-dia-xuoc': 'Đĩa xước', 'meme-hoat-hinh': 'Hoạt hình', 'meme-dam-tat': 'Đấm / tát',
  'meme-mo-bai': 'Mở bài / ding', 'meme-kiem-duyet': 'Kiểm duyệt (bíp)', 'meme-kich-tinh': 'Kịch tính', 'meme-loi-may': 'Lỗi máy', 'meme-dam-dong': 'Đám đông', 'meme-tim-dong-ho': 'Tim / đồng hồ',
};
export const tenNhomMeme = (nhom: string, nhomVi?: string): string => nhomVi || TEN_NHOM_MEME[nhom] || nhom.replace(/^meme-/, '').replace(/-/g, ' ');

const boDau = (x: string): string => x.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();

/**
 * Chọn MỘT mục kho theo mô tả tự do ("tiếng cười", "boom troll"…) cho `them_tu_kho` khi AI không có id. Điểm = số từ
 * khớp (tên Việt/tên/nhóm/thẻ, bỏ dấu); hoà ⇒ ưu tiên mục meme khi mô tả là âm thanh vui, rồi mục ngắn hơn, rồi
 * mục có tệp sẵn. Không từ nào khớp ⇒ null.
 */
export function chonMucTheoMoTa(ds: MucKho[], tim: string, loai?: MucKho['loai'][]): MucKho | null {
  const tu = boDau(tim).split(/[\s,.;/]+/).filter((x) => x.length > 1 && !['tieng', 'am', 'thanh', 'hieu', 'ung', 'cho', 'mot', 'cai'].includes(x));
  if (!tu.length) return null;
  let tot: { m: MucKho; d: number } | null = null;
  for (const m of ds) {
    if (loai && !loai.includes(m.loai)) continue;
    if (!dungDuoc(m)) continue;
    const ten = boDau(`${m.tenVi} ${m.ten}`);
    const the = m.the.map(boDau);
    const nhom = boDau(`${m.nhom} ${laMucMeme(m) ? tenNhomMeme(m.nhom, m.nhomVi) : ''}`);
    let d = 0;
    for (const t of tu) {
      if (the.some((x) => x === t || x.split(/\s+/).includes(t))) d += 3;
      else if (nhom.includes(t)) d += 2;
      else if (ten.includes(t)) d += 1.5;
    }
    if (!d) continue;
    if (laMucMeme(m)) d += 0.3;
    if (m.coTep !== false) d += 0.2;
    if (typeof m.thoiLuong === 'number') d -= Math.min(0.2, m.thoiLuong / 100);
    if (!tot || d > tot.d) tot = { m, d };
  }
  return tot?.m ?? null;
}

export interface ChoVap { t: number; dai: number; ly: 'tu' | 'ngap'; nguon: string; daCat?: boolean }

/**
 * Chỗ ngập ngừng / từ đệm (giây NGUỒN, theo mã nguồn) ⇒ mốc trên bản dựng (giây dựng). Một nguồn dùng nhiều lần thì
 * mỗi lần một mốc. Chỗ vấp ĐÃ bị cắt (cat_tu_dem) ⇒ mốc ở đúng mối nối nơi nó từng nằm (`daCat`, dai 0) — vẫn là
 * "chỗ mình vấp" để chèn tiếng cười/boom.
 */
export function choVapTheoChuoi(chuoi: Clip[], khoang: Array<{ nguon: string; a: number; b: number; ly: 'tu' | 'ngap' }>): ChoVap[] {
  const dau = batDauClip(chuoi);
  const tron = (x: number) => Math.round(x * 1000) / 1000;
  const ra: ChoVap[] = [];
  for (const k of khoang) {
    let thay = false;
    chuoi.forEach((c, i) => {
      if (c.tat || k.nguon !== c.nguon) return;
      const a = Math.max(k.a, c.a);
      const b = Math.min(k.b, c.b);
      if (b - a < 0.05) return;
      thay = true;
      const t = dau[i] + dungTai(c, a);
      ra.push({ t: tron(t), dai: tron(dau[i] + dungTai(c, b) - t), ly: k.ly, nguon: c.nguon });
    });
    if (thay) continue;
    // Đã cắt: clip liền sau chỗ cắt bắt đầu sát đuôi khoảng (trong 0,3 s), clip trước cùng nguồn kết thúc sát đầu khoảng.
    chuoi.forEach((c, i) => {
      const truoc = chuoi[i - 1];
      if (i === 0 || c.tat || c.nguon !== k.nguon || !truoc || truoc.nguon !== k.nguon) return;
      if (c.a >= k.b - 0.3 && c.a <= k.b + 0.3 && truoc.b >= k.a - 0.3 && truoc.b <= k.a + 0.3) {
        ra.push({ t: tron(dau[i]), dai: 0, ly: k.ly, nguon: c.nguon, daCat: true });
      }
    });
  }
  return ra.sort((x, y) => x.t - y.t);
}

/** Phần dự án mà việc ghi nguồn / kiểm phân phối lại cần đọc (`videoPhu` tuỳ chọn cho nơi gọi cũ). */
export type DuAnDungKho = Pick<DuAn, 'lop' | 'amPhu' | 'mau'> & Partial<Pick<DuAn, 'videoPhu'>>;

/**
 * Id các mục kho dự án đang dùng: lớp ảnh/lottie/3D/ảnh stock (`khoId`), âm thanh phụ, video phủ B-roll từ kho
 * (`khoId`), LUT + lớp phủ màu (theo đường dẫn), HDRI môi trường của lớp 3D (`baChieu.hdri`, theo đường dẫn).
 */
export function idKhoCuaDuAn(d: DuAnDungKho, kho: MucKho[]): string[] {
  const duong = new Set([d.mau.lut, d.mau.lopPhu?.tep, ...d.lop.map((l) => (l.loai === 'chu' || l.loai === 'anh' ? l.baChieu?.hdri : undefined))].filter((x): x is string => !!x));
  return [...new Set([
    ...d.lop.flatMap((l) => (l.loai === 'anh' && l.khoId ? [l.khoId] : [])),
    ...d.amPhu.map((m) => m.khoId),
    ...(d.videoPhu ?? []).flatMap((v) => (v.khoId ? [v.khoId] : [])),
    ...kho.filter((m) => m.duongDan && duong.has(m.duongDan)).map((m) => m.id),
  ])];
}

/**
 * Mục kho dự án đang dùng mà giấy phép KHÔNG cho mang tệp gốc đi (`choPhepPhanPhoiLai: false` — Mixkit). Dùng trong
 * video xuất ra thì được; chép tệp ra gói / thư mục chia sẻ thì không. Rỗng ⇒ mang đi thoải mái.
 */
export function mucKhongPhanPhoiLai(d: DuAnDungKho, kho: MucKho[]): Array<{ id: string; tenVi: string; nguon: string; giayPhep: string }> {
  const theoId = new Map(kho.map((m) => [m.id, m]));
  return idKhoCuaDuAn(d, kho).flatMap((id) => {
    const m = theoId.get(id);
    return m && !m.choPhepPhanPhoiLai ? [{ id, tenVi: m.tenVi, nguon: m.nguon, giayPhep: m.giayPhep }] : [];
  });
}

/** Lời cảnh báo (tiếng Việt, một đoạn) khi dự án mang tệp không được phân phối lại; '' nếu không có. */
export function canhBaoPhanPhoiLai(ds: Array<{ tenVi: string }>): string {
  if (!ds.length) return '';
  const ten = ds.slice(0, 5).map((x) => `“${x.tenVi}”`).join(', ');
  return `${ds.length} tài nguyên (${ten}${ds.length > 5 ? '…' : ''}) chỉ được dùng TRONG video xuất ra — giấy phép không cho chép tệp gốc đi nơi khác. Không gửi kèm các tệp này khi chia sẻ dự án / gói.`;
}

export interface GhiNguonDuAn {
  /** Đoạn ghi nguồn dán thẳng vào mô tả bài đăng ('' nếu không cần ghi gì). */
  vanBan: string;
  /** Có mục CC-BY (hoặc giấy phép khác) BẮT BUỘC ghi nguồn. */
  batBuoc: boolean;
  /** Mọi mục kho đang dùng, kể cả không bắt buộc ghi (để hiện bảng giấy phép). */
  muc: Array<{ id: string; tenVi: string; giayPhep: string; nguon: string; yeuCauGhiNguon: boolean; cauGhiNguon: string | null; choPhepPhanPhoiLai: boolean }>;
  /** Mục KHÔNG được mang tệp gốc đi (Mixkit) — gói / chia sẻ dự án không được kèm tệp của chúng. */
  khongPhanPhoiLai: string[];
}

/**
 * Ghi nguồn cho gói đăng bài của MỘT dự án: gom câu ghi nguồn của mọi mục kho đang dùng mà giấy phép bắt buộc ghi
 * (CC-BY…). Cùng văn bản với tệp "— ghi nguồn.txt" cạnh bản xuất. Hàm thuần — agent gói đăng bài gọi thẳng.
 */
export function ghiNguonChoDuAn(duAn: DuAnDungKho, kho: MucKho[]): GhiNguonDuAn {
  const ids = idKhoCuaDuAn(duAn, kho);
  const theoId = new Map(kho.map((m) => [m.id, m]));
  const muc = ids.flatMap((id) => {
    const m = theoId.get(id);
    return m ? [{ id, tenVi: m.tenVi, giayPhep: m.giayPhep, nguon: m.nguon, yeuCauGhiNguon: m.yeuCauGhiNguon, cauGhiNguon: m.cauGhiNguon, choPhepPhanPhoiLai: m.choPhepPhanPhoiLai }] : [];
  });
  const vanBan = gomGhiNguon(kho, ids);
  return { vanBan, batBuoc: !!vanBan, muc, khongPhanPhoiLai: muc.filter((m) => !m.choPhepPhanPhoiLai).map((m) => m.id) };
}

/** Thống kê theo nguồn cho trang "Giấy phép & ghi nguồn": nguồn nào, bao nhiêu mục, mấy mục trong kho lõi. */
export function thongKeNguon(kho: MucKho[], nguon: Record<string, NguonKho>): Array<{ id: string; nguon: NguonKho | null; soMuc: number; soLoi: number; giayPhep: string[]; soKhongPhanPhoi: number }> {
  const dem = new Map<string, { soMuc: number; soLoi: number; giayPhep: Set<string>; soKhongPhanPhoi: number }>();
  for (const m of kho) {
    const k = m.nguonId || '(không rõ)';
    const x = dem.get(k) ?? { soMuc: 0, soLoi: 0, giayPhep: new Set<string>(), soKhongPhanPhoi: 0 };
    x.soMuc += 1;
    if (!m.choPhepPhanPhoiLai) x.soKhongPhanPhoi += 1;
    if (m.goc === 'loi') x.soLoi += 1;
    if (m.giayPhep) x.giayPhep.add(m.giayPhep);
    dem.set(k, x);
  }
  return [...dem.entries()]
    .map(([id, x]) => ({ id, nguon: nguon[id] ?? null, soMuc: x.soMuc, soLoi: x.soLoi, giayPhep: [...x.giayPhep], soKhongPhanPhoi: x.soKhongPhanPhoi }))
    .sort((a, b) => b.soMuc - a.soMuc);
}
