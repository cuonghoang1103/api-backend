/**
 * LỊCH ĐĂNG BÀI (đợt N) — phần THUẦN (có test `dangBai.test.ts`): mô hình bài đăng, chuyển trạng thái, cổng "đã duyệt
 * chưa", chọn chiến lược theo nền tảng (lịch của nền tảng hay máy tự đăng), lịch hằng ngày, giờ vàng, luật giọng
 * thương hiệu + kiểm, prompt cho AI, plist launchd, che bí mật trong log.
 *
 * NGUYÊN TẮC (không nới):
 *  - Không bài nào lên mạng khi người dùng CHƯA bấm "Duyệt" trong app. Duyệt đóng dấu `bam` = băm nội dung đúng lúc
 *    duyệt; sửa bất cứ gì (chữ, ảnh bìa, giờ, bật/tắt nền tảng) ⇒ băm lệch ⇒ `kiemDuocDang` từ chối, và `suaBai` đưa
 *    bài về "chờ duyệt". Hàng đợi ở main gọi `kiemDuocDang` NGAY TRƯỚC mỗi lần đẩy lên mạng (kể cả lời gọi từ main).
 *  - Không có hành động duyệt / đăng cho agent (MCP chỉ: xem, thêm, sửa nháp).
 */
import { chuanHoaHashtag } from './goiDangBai';

export type NenTang = 'youtube' | 'facebook' | 'instagram' | 'tiktok' | 'cuongthai';
export const NEN_TANG: NenTang[] = ['youtube', 'facebook', 'instagram', 'tiktok', 'cuongthai'];
export const TEN_NEN_TANG: Record<NenTang, string> = { youtube: 'YouTube', facebook: 'Facebook Page', instagram: 'Instagram Reels', tiktok: 'TikTok (hộp nháp)', cuongthai: 'cuongthai.com' };

export type TrangThaiDang = 'cho-duyet' | 'da-duyet' | 'da-len-lich' | 'dang-dang' | 'da-dang' | 'loi';
export const TEN_TRANG_THAI: Record<TrangThaiDang, string> = {
  'cho-duyet': 'Chờ duyệt', 'da-duyet': 'Đã duyệt', 'da-len-lich': 'Đã lên lịch', 'dang-dang': 'Đang đăng', 'da-dang': 'Đã đăng', loi: 'Lỗi',
};

/** lich-nen-tang = tải lên ngay, NỀN TẢNG tự đăng đúng giờ (Mac tắt cũng được); may-dang = app đăng lúc đến giờ (cần Mac bật); dang-ngay = giờ đã tới. */
export type ChienLuoc = 'lich-nen-tang' | 'may-dang' | 'dang-ngay';

export interface NoiDung {
  tieuDe: string;
  moTa: string;
  hashtag: string[];
  /** Ảnh bìa: `muc:<đường dẫn trong mục>` (thumbnail của gói đăng bài / ảnh bìa bản xuất) hoặc `app:<tên tệp>` (khung app trích). */
  anhBia: string | null;
}

export interface DuyetNenTang { luc: number; bam: string }

export interface DangNenTang {
  bat: boolean;
  noiDung: NoiDung;
  trangThai: TrangThaiDang;
  duyet: DuyetNenTang | null;
  chienLuoc?: ChienLuoc;
  loi?: string;
  link?: string;
  /** Ghi chú sau khi đăng (ảnh bìa chưa đặt được, TikTok vào hộp nháp…). */
  ghiChu?: string;
  /** Mã video / bài trên nền tảng (YouTube videoId, FB video id, IG media id, TikTok publish_id). */
  maTuXa?: string;
  soLanThu: number;
  /** Lỗi tạm (429, mạng) ⇒ không thử lại trước mốc này (ms). */
  thuLaiSau?: number;
  tienDo?: number;
  capNhat: number;
}

export interface BaiDang {
  id: string;
  mucId: string;
  /** Tên tệp bản xuất (.mp4) nằm trực tiếp trong thư mục mục. */
  tep: string;
  tenHienThi: string;
  rong: number | null;
  cao: number | null;
  thoiLuong: number | null;
  /** Giờ đăng (ms, giờ máy). null = chưa xếp lịch (không duyệt được). */
  gioDang: number | null;
  taoLuc: number;
  nenTang: Record<NenTang, DangNenTang>;
  /** Kiểm giọng thương hiệu (số liệu khoe, mục tiêu cá nhân, ngôi xưng) — hiện ở màn duyệt. */
  canhBao: string[];
  nguonNhap: 'trong' | 'goi' | 'ai' | 'tay';
  /** lich = "AI đăng theo lịch" (chạy sau khi người dùng Duyệt); ngay = "Tự đăng ngay" (cú bấm xác nhận của người = duyệt). */
  cheDo: 'lich' | 'ngay';
}

// ── Băm (không phải bảo mật — chỉ để biết nội dung đã đổi sau khi duyệt) ──

/** cyrb53 — băm 53 bit nhanh, thuần JS (renderer + main dùng chung). */
export function bam(s: string): string {
  let h1 = 0xdeadbeef ^ 0;
  let h2 = 0x41c6ce57 ^ 0;
  for (let i = 0; i < s.length; i += 1) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0');
}

/** Băm đúng những gì sẽ lên mạng ở một nền tảng: video, giờ, chữ, hashtag, ảnh bìa. */
export function bamNenTang(b: BaiDang, nt: NenTang): string {
  const p = b.nenTang[nt];
  return bam(JSON.stringify([b.mucId, b.tep, b.gioDang, nt, p.bat, p.noiDung.tieuDe, p.noiDung.moTa, p.noiDung.hashtag, p.noiDung.anhBia]));
}

// ── Tạo / chuẩn hoá ──

export const noiDungTrong = (): NoiDung => ({ tieuDe: '', moTa: '', hashtag: [], anhBia: null });
const dangTrong = (bat: boolean, now: number): DangNenTang => ({ bat, noiDung: noiDungTrong(), trangThai: 'cho-duyet', duyet: null, soLanThu: 0, capNhat: now });

export function taoBai(o: { id: string; mucId: string; tep: string; tenHienThi?: string; rong?: number | null; cao?: number | null; thoiLuong?: number | null }, now: number): BaiDang {
  const doc = !!(o.rong && o.cao && o.cao > o.rong);
  return {
    id: o.id, mucId: o.mucId, tep: o.tep, tenHienThi: (o.tenHienThi ?? o.tep).slice(0, 120),
    rong: o.rong ?? null, cao: o.cao ?? null, thoiLuong: o.thoiLuong ?? null, gioDang: null, taoLuc: now,
    // Video dọc ⇒ bật cả 4; ngang ⇒ YouTube + Facebook (Reels/TikTok là định dạng dọc).
    nenTang: { youtube: dangTrong(true, now), facebook: dangTrong(true, now), instagram: dangTrong(doc, now), tiktok: dangTrong(doc, now), cuongthai: dangTrong(true, now) },
    canhBao: [], nguonNhap: 'trong', cheDo: 'lich',
  };
}

const TRANG_THAI: TrangThaiDang[] = ['cho-duyet', 'da-duyet', 'da-len-lich', 'dang-dang', 'da-dang', 'loi'];
const chu = (v: unknown, toiDa: number): string => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').slice(0, toiDa) : '');
const so = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
export const laAnhBia = (v: unknown): v is string => typeof v === 'string' && /^(muc:[\p{L}\p{N} ._()\[\]/-]{1,160}\.(jpe?g|png)|app:[a-z0-9-]{1,80}\.jpg)$/iu.test(v) && !v.includes('..');

export function chuanHoaNoiDung(v: unknown): NoiDung {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  return {
    tieuDe: chu(o.tieuDe, 150).replace(/\s+/g, ' ').trim(),
    moTa: chu(o.moTa, 5000),
    hashtag: chuanHoaHashtag((Array.isArray(o.hashtag) ? o.hashtag : []).filter((x): x is string => typeof x === 'string')),
    anhBia: laAnhBia(o.anhBia) ? o.anhBia : null,
  };
}

/** Dữ liệu trên đĩa (có thể bị sửa tay) ⇒ hàng đợi hợp lệ. Bài lỗi cấu trúc bị bỏ. */
export function chuanHoaHangDang(v: unknown): BaiDang[] {
  if (!Array.isArray(v)) return [];
  const ra: BaiDang[] = [];
  for (const x of v.slice(0, 500)) {
    if (!x || typeof x !== 'object') continue;
    const o = x as Record<string, unknown>;
    if (typeof o.id !== 'string' || !/^[a-z0-9-]{4,64}$/.test(o.id) || typeof o.mucId !== 'string' || typeof o.tep !== 'string' || !/\.mp4$/i.test(o.tep)) continue;
    const ntv = (o.nenTang && typeof o.nenTang === 'object' ? o.nenTang : {}) as Record<string, unknown>;
    const nenTang = {} as Record<NenTang, DangNenTang>;
    for (const nt of NEN_TANG) {
      const p = (ntv[nt] && typeof ntv[nt] === 'object' ? ntv[nt] : {}) as Record<string, unknown>;
      const dy = p.duyet && typeof p.duyet === 'object' ? p.duyet as Record<string, unknown> : null;
      nenTang[nt] = {
        bat: p.bat === true,
        noiDung: chuanHoaNoiDung(p.noiDung),
        trangThai: TRANG_THAI.includes(p.trangThai as TrangThaiDang) ? p.trangThai as TrangThaiDang : 'cho-duyet',
        duyet: dy && typeof dy.bam === 'string' && typeof dy.luc === 'number' ? { luc: dy.luc, bam: dy.bam } : null,
        ...(p.chienLuoc === 'lich-nen-tang' || p.chienLuoc === 'may-dang' || p.chienLuoc === 'dang-ngay' ? { chienLuoc: p.chienLuoc } : {}),
        ...(typeof p.loi === 'string' ? { loi: p.loi.slice(0, 500) } : {}),
        ...(typeof p.link === 'string' && /^https:\/\//.test(p.link) ? { link: p.link.slice(0, 300) } : {}),
        ...(typeof p.maTuXa === 'string' ? { maTuXa: p.maTuXa.slice(0, 120) } : {}),
        ...(typeof p.ghiChu === 'string' ? { ghiChu: p.ghiChu.slice(0, 400) } : {}),
        soLanThu: so(p.soLanThu) ?? 0,
        ...(so(p.thuLaiSau) !== null ? { thuLaiSau: so(p.thuLaiSau)! } : {}),
        capNhat: so(p.capNhat) ?? 0,
      };
      // "Đang đăng" lúc app tắt giữa chừng ⇒ coi là lỗi tạm để thử lại (duyệt vẫn còn hiệu lực nếu băm khớp).
      if (nenTang[nt].trangThai === 'dang-dang') nenTang[nt] = { ...nenTang[nt], trangThai: 'loi', loi: 'App tắt giữa lúc đang đăng — thử lại.' };
    }
    ra.push({
      id: o.id, mucId: o.mucId.slice(0, 200), tep: o.tep.slice(0, 200), tenHienThi: chu(o.tenHienThi, 120) || o.tep,
      rong: so(o.rong), cao: so(o.cao), thoiLuong: so(o.thoiLuong), gioDang: so(o.gioDang), taoLuc: so(o.taoLuc) ?? 0,
      nenTang, canhBao: (Array.isArray(o.canhBao) ? o.canhBao : []).filter((c): c is string => typeof c === 'string').slice(0, 20),
      nguonNhap: o.nguonNhap === 'goi' || o.nguonNhap === 'ai' || o.nguonNhap === 'tay' ? o.nguonNhap : 'trong',
      cheDo: o.cheDo === 'ngay' ? 'ngay' : 'lich',
    });
  }
  return ra;
}

// ── Trạng thái ──

/** Đã đẩy lên nền tảng (hoặc đang đẩy) ⇒ nội dung ở nền tảng đó không sửa được trong app nữa. */
export const daDay = (p: DangNenTang): boolean => p.trangThai === 'dang-dang' || p.trangThai === 'da-dang' || (p.trangThai === 'da-len-lich' && !!p.maTuXa);

/** Chuyển trạng thái hợp lệ của MỘT nền tảng (bảng cứng; ngoài bảng ⇒ ném lỗi). */
export const CHUYEN_HOP_LE: Record<TrangThaiDang, TrangThaiDang[]> = {
  'cho-duyet': ['da-duyet'],
  'da-duyet': ['dang-dang', 'cho-duyet'],
  'dang-dang': ['da-len-lich', 'da-dang', 'loi'],
  'da-len-lich': ['da-dang', 'loi'],
  'da-dang': [],
  loi: ['dang-dang', 'cho-duyet', 'da-duyet'],
};

export function chuyen(p: DangNenTang, den: TrangThaiDang, now: number, them: Partial<Pick<DangNenTang, 'loi' | 'link' | 'maTuXa' | 'chienLuoc' | 'thuLaiSau' | 'tienDo' | 'ghiChu' | 'soLanThu'>> = {}): DangNenTang {
  if (!CHUYEN_HOP_LE[p.trangThai].includes(den)) throw new Error(`Không chuyển được "${TEN_TRANG_THAI[p.trangThai]}" ⇒ "${TEN_TRANG_THAI[den]}".`);
  const ra: DangNenTang = { ...p, trangThai: den, capNhat: now, ...them };
  if (den !== 'loi') { delete ra.loi; delete ra.thuLaiSau; }
  if (den === 'loi' && them.soLanThu === undefined) ra.soLanThu = p.soLanThu + 1;
  if (den === 'cho-duyet') ra.duyet = null;
  if (den !== 'dang-dang') delete ra.tienDo;
  return ra;
}

/** Trạng thái gộp của cả bài (để lọc / hiện chip): tệ nhất trong các nền tảng đang bật. */
export function trangThaiBai(b: BaiDang): TrangThaiDang {
  const ds = NEN_TANG.filter((nt) => b.nenTang[nt].bat).map((nt) => b.nenTang[nt].trangThai);
  if (!ds.length) return 'cho-duyet';
  for (const t of ['loi', 'cho-duyet', 'dang-dang', 'da-duyet', 'da-len-lich'] as TrangThaiDang[]) if (ds.includes(t)) return t;
  return 'da-dang';
}

/** Lỗi nội dung chặn duyệt (thiếu chữ bắt buộc, vượt giới hạn nền tảng). */
export function loiNoiDung(b: BaiDang, nt: NenTang): string | null {
  const nd = b.nenTang[nt].noiDung;
  const ten = TEN_NEN_TANG[nt];
  if (nt === 'youtube') {
    if (!nd.tieuDe.trim()) return `${ten}: thiếu tiêu đề.`;
    if (nd.tieuDe.length > 100) return `${ten}: tiêu đề quá 100 ký tự.`;
    if (/[<>]/.test(nd.tieuDe) || /[<>]/.test(nd.moTa)) return `${ten}: YouTube không nhận ký tự < > trong tiêu đề / mô tả.`;
    if (chuThich(nt, nd).length > 5000) return `${ten}: mô tả + hashtag quá 5000 ký tự.`;
  } else {
    if (!nd.moTa.trim() && !nd.tieuDe.trim()) return `${ten}: thiếu chú thích.`;
    if (chuThich(nt, nd).length > 2200 && nt !== 'facebook') return `${ten}: chú thích + hashtag quá 2200 ký tự.`;
    if (nt === 'instagram' && nd.hashtag.length > 30) return `${ten}: Instagram nhận tối đa 30 hashtag.`;
  }
  return null;
}

export interface KetQuaDuyet { bai: BaiDang; loi: string[] }

/**
 * DUYỆT một bài (chỉ gọi từ thao tác của người trong app — main kiểm phiếu duyệt + thao tác chuột/phím thật). Đóng dấu
 * băm cho mọi nền tảng đang bật còn "chờ duyệt" (hoặc lỗi chưa có duyệt). Chưa có giờ / nội dung lỗi ⇒ không duyệt.
 */
export function duyetBai(b: BaiDang, now: number): KetQuaDuyet {
  const loi: string[] = [];
  if (b.gioDang === null) loi.push('Chưa xếp giờ đăng.');
  const bat = NEN_TANG.filter((nt) => b.nenTang[nt].bat);
  if (!bat.length) loi.push('Chưa bật nền tảng nào.');
  for (const nt of bat) { const l = loiNoiDung(b, nt); if (l) loi.push(l); }
  if (loi.length) return { bai: b, loi };
  const nenTang = { ...b.nenTang };
  for (const nt of bat) {
    const p = nenTang[nt];
    if (p.trangThai !== 'cho-duyet' && !(p.trangThai === 'loi' && !p.duyet)) continue;
    const p2 = p.trangThai === 'loi' ? chuyen(p, 'cho-duyet', now) : p;
    nenTang[nt] = { ...chuyen(p2, 'da-duyet', now), duyet: { luc: now, bam: bamNenTang({ ...b, nenTang }, nt) } };
  }
  return { bai: { ...b, nenTang }, loi: [] };
}

/**
 * "TỰ ĐĂNG NGAY": cú bấm xác nhận của người (sau khi đã xem đủ video, chữ, hashtag, bìa) CHÍNH LÀ bước duyệt — giờ
 * đăng = bây giờ. Chỉ gọi từ thao tác người trong app (main kiểm phiếu + thao tác thật), không có đường cho agent.
 */
export function duyetDangNgay(b: BaiDang, now: number): KetQuaDuyet {
  const r = suaBai(b, { gioDang: now, cheDo: 'ngay' }, now);
  if (r.loi) return { bai: b, loi: [r.loi] };
  return duyetBai(r.bai, now);
}

/**
 * CỔNG cuối cùng trước khi đẩy lên mạng. null = được đăng; chuỗi = lý do từ chối. Gọi ngay trước MỖI lần tải lên —
 * kể cả lời gọi phát sinh trong main (bộ hẹn giờ, launchd, thử lại).
 */
export function kiemDuocDang(b: BaiDang, nt: NenTang): string | null {
  const p = b.nenTang[nt];
  if (!p.bat) return 'Nền tảng này đang tắt cho bài.';
  if (!p.duyet) return 'Bài CHƯA được duyệt — chỉ người dùng duyệt trong app (Lịch đăng › Duyệt).';
  if (p.duyet.bam !== bamNenTang(b, nt)) return 'Nội dung đã đổi sau khi duyệt — cần duyệt lại.';
  if (b.gioDang === null) return 'Chưa có giờ đăng.';
  if (p.trangThai !== 'da-duyet' && p.trangThai !== 'loi') return `Trạng thái "${TEN_TRANG_THAI[p.trangThai]}" — không đăng lại.`;
  return null;
}

export interface ThayDoiBai {
  gioDang?: number | null;
  nenTang?: Partial<Record<NenTang, { bat?: boolean; noiDung?: Partial<NoiDung> }>>;
  tenHienThi?: string;
  cheDo?: 'lich' | 'ngay';
}

/**
 * Sửa bài. Mọi thay đổi chạm tới thứ sẽ lên mạng ⇒ các nền tảng chưa đẩy về "chờ duyệt" (xoá dấu duyệt).
 * Nền tảng đã đẩy (đang đăng / đã lên lịch trên nền tảng / đã đăng) không sửa được — báo lỗi thay vì âm thầm bỏ.
 */
export function suaBai(b: BaiDang, td: ThayDoiBai, now: number): { bai: BaiDang; loi?: string; veChoDuyet: boolean } {
  const dayRoi = NEN_TANG.filter((nt) => daDay(b.nenTang[nt]));
  if (td.gioDang !== undefined && td.gioDang !== b.gioDang && dayRoi.length) {
    return { bai: b, veChoDuyet: false, loi: `Đã đẩy lên ${dayRoi.map((x) => TEN_NEN_TANG[x]).join(', ')} — đổi giờ trên nền tảng đó, hoặc tạo bài mới.` };
  }
  const nenTang = { ...b.nenTang };
  let doi = td.gioDang !== undefined && td.gioDang !== b.gioDang;
  for (const nt of NEN_TANG) {
    const x = td.nenTang?.[nt];
    if (!x) continue;
    const p = nenTang[nt];
    const nd = x.noiDung ? chuanHoaNoiDung({ ...p.noiDung, ...x.noiDung }) : p.noiDung;
    const bat = typeof x.bat === 'boolean' ? x.bat : p.bat;
    if (JSON.stringify(nd) === JSON.stringify(p.noiDung) && bat === p.bat) continue;
    if (daDay(p)) return { bai: b, veChoDuyet: false, loi: `${TEN_NEN_TANG[nt]} đã được đẩy lên — không sửa trong app được nữa.` };
    nenTang[nt] = { ...p, noiDung: nd, bat, capNhat: now };
    doi = true;
  }
  const bai: BaiDang = { ...b, nenTang, ...(td.gioDang !== undefined ? { gioDang: td.gioDang } : {}), ...(typeof td.tenHienThi === 'string' && td.tenHienThi.trim() ? { tenHienThi: td.tenHienThi.trim().slice(0, 120) } : {}), ...(td.cheDo === 'lich' || td.cheDo === 'ngay' ? { cheDo: td.cheDo } : {}) };
  if (!doi) return { bai, veChoDuyet: false };
  let veChoDuyet = false;
  for (const nt of NEN_TANG) {
    const p = bai.nenTang[nt];
    if (daDay(p)) continue;
    if (p.duyet || p.trangThai !== 'cho-duyet') veChoDuyet = true;
    bai.nenTang[nt] = { ...p, trangThai: 'cho-duyet', duyet: null, capNhat: now };
    delete bai.nenTang[nt].loi;
    delete bai.nenTang[nt].thuLaiSau;
  }
  bai.canhBao = kiemCaBai(bai);
  return { bai, veChoDuyet };
}

// ── Chiến lược theo nền tảng ──

const PHUT = 60_000;
const NGAY = 24 * 60 * PHUT;

/**
 * YouTube: `status.publishAt` (video riêng tư, YouTube tự công khai đúng giờ) — cần ≥ 15 phút phía trước.
 * Facebook Page: `scheduled_publish_time` — 10 phút … 30 ngày phía trước (xa hơn ⇒ máy chờ tới khi vào khoảng đó).
 * Instagram Reels, TikTok hộp nháp, cuongthai.com (bài feed chưa có trường hẹn giờ): KHÔNG có lịch qua API ⇒ máy đăng
 * đúng giờ (cần Mac bật, hoặc launchd đăng bù).
 */
export function chonChienLuoc(nt: NenTang, gioDang: number, now: number): ChienLuoc {
  const con = gioDang - now;
  if (nt === 'youtube') return con >= 15 * PHUT ? 'lich-nen-tang' : 'dang-ngay';
  if (nt === 'facebook') return con < 10 * PHUT ? 'dang-ngay' : con <= 30 * NGAY - 10 * PHUT ? 'lich-nen-tang' : 'may-dang';
  return con <= 0 ? 'dang-ngay' : 'may-dang';
}

/** Có nên ra tay với nền tảng này ở lượt hẹn giờ này không (đã duyệt + đúng chiến lược + hết thời gian chờ thử lại). */
export function denLuot(b: BaiDang, nt: NenTang, now: number): boolean {
  const p = b.nenTang[nt];
  if (kiemDuocDang(b, nt) !== null) return false;
  if (p.thuLaiSau && now < p.thuLaiSau) return false;
  if (p.trangThai === 'loi' && p.soLanThu >= SO_LAN_THU_TU_DONG) return false;
  return chonChienLuoc(nt, b.gioDang!, now) !== 'may-dang';
}

export const SO_LAN_THU_TU_DONG = 5;
/** Lùi khi lỗi tạm: 1, 2, 4, 8, 16 phút (hoặc Retry-After của nền tảng nếu lớn hơn). */
export const thoiGianLui = (soLan: number, retryAfterMs = 0): number => Math.max(retryAfterMs, Math.min(60, 2 ** Math.max(0, soLan - 1)) * PHUT);

/** Các nền tảng cần MÁY bật đúng giờ (không có lịch của nền tảng) — để cảnh báo "cần Mac bật lúc X". */
export function canMayBat(ds: BaiDang[], now: number): Array<{ id: string; nt: NenTang; gio: number }> {
  const ra: Array<{ id: string; nt: NenTang; gio: number }> = [];
  for (const b of ds) {
    if (b.gioDang === null) continue;
    for (const nt of NEN_TANG) {
      const p = b.nenTang[nt];
      if (!p.bat || daDay(p) || p.trangThai === 'da-dang') continue;
      if (chonChienLuoc(nt, b.gioDang, now) === 'may-dang') ra.push({ id: b.id, nt, gio: b.gioDang });
    }
  }
  return ra.sort((a, c) => a.gio - c.gio);
}

/** Video dọc ≤ 3 phút ⇒ YouTube tự xếp vào Shorts. */
export const laShorts = (rong: number | null, cao: number | null, thoiLuong: number | null): boolean => !!(rong && cao && cao > rong && thoiLuong !== null && thoiLuong <= 180);

// ── Lịch hằng ngày + giờ vàng ──

/** Mốc ms của `gio:phut` cùng ngày với `d` (giờ máy). */
function mocTrongNgay(d: Date, gio: number, phut: number): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), gio, phut, 0, 0).getTime();
}
const ngayCua = (t: number): string => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; };

/**
 * "Mỗi ngày 1 bài lúc 19:30": xếp các bài theo thứ tự vào các ngày liên tiếp, bắt đầu từ mốc gần nhất còn cách `now`
 * ít nhất `dem` phút (mặc định 20 — đủ để duyệt + tải lên). Bỏ qua ngày đã có bài khác (`ngayDaCo` = giờ đăng của các
 * bài đang có lịch). `cachNgay` = 2 ⇒ hai ngày một bài.
 */
export function xepLichHangNgay(ids: string[], o: { gio: number; phut: number; cachNgay?: number; dem?: number; ngayDaCo?: number[] }, now: number): Record<string, number> {
  const ra: Record<string, number> = {};
  const daCo = new Set((o.ngayDaCo ?? []).map(ngayCua));
  const cach = Math.max(1, Math.floor(o.cachNgay ?? 1));
  const d = new Date(now);
  let moc = mocTrongNgay(d, o.gio, o.phut);
  if (moc < now + (o.dem ?? 20) * PHUT) { d.setDate(d.getDate() + 1); moc = mocTrongNgay(d, o.gio, o.phut); }
  for (const id of ids) {
    let lan = 0;
    while (daCo.has(ngayCua(moc)) && lan < 400) { d.setDate(d.getDate() + 1); moc = mocTrongNgay(d, o.gio, o.phut); lan += 1; }
    ra[id] = moc;
    daCo.add(ngayCua(moc));
    d.setDate(d.getDate() + cach);
    moc = mocTrongNgay(d, o.gio, o.phut);
  }
  return ra;
}

export const GHI_CHU_GIO_VANG = 'Gợi ý CHUNG theo thói quen xem phổ biến ở Việt Nam (giờ máy) — không phải số đo của kênh bạn. Khi kênh có số liệu riêng, hãy theo số liệu đó.';
export const GIO_VANG: Record<NenTang, { gio: string[]; ly: string }> = {
  youtube: { gio: ['12:00', '19:30', '21:00'], ly: 'Nghỉ trưa và buổi tối sau giờ làm / học.' },
  facebook: { gio: ['11:30', '20:00'], ly: 'Giờ lướt nghỉ trưa và tối.' },
  instagram: { gio: ['11:30', '19:00', '21:30'], ly: 'Nghỉ trưa, tối và trước khi ngủ.' },
  tiktok: { gio: ['12:00', '19:30', '22:00'], ly: 'Nghỉ trưa, tối và khuya.' },
  cuongthai: { gio: ['20:00'], ly: 'Trang cá nhân — đăng cùng giờ với bài chính.' },
};

// ── Giọng thương hiệu ──

/** Luật giọng — đưa nguyên vào prompt AI, và `kiemGiongThuongHieu` kiểm lại sau khi AI viết. */
export const LUAT_GIONG = [
  'Xưng "mình", gọi người xem là "bạn" — giọng một dev chia sẻ điều mình đang học / làm, gần gũi, rõ ràng, không giật tít câu view.',
  'KHÔNG khoe số liệu: không nêu lượt xem, số người theo dõi, số học viên / người học, số khoá học / bài học / video, doanh thu.',
  'KHÔNG nêu mục tiêu hay hoàn cảnh cá nhân của chủ kênh: ra trường, tốt nghiệp, xin việc / tìm việc, OJT / thực tập, phỏng vấn, CV, học bổng.',
  'Chỉ nói đúng nội dung video (theo transcript) — không bịa chi tiết, không hứa hẹn.',
];

const boDau = (x: string) => x.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

/** Kiểm đơn giản trên chữ đã viết ⇒ danh sách cảnh báo (rỗng = sạch). Không chặn duyệt, chỉ hiện cho người dùng thấy. */
export function kiemGiongThuongHieu(chuVao: string): string[] {
  const s = boDau(chuVao);
  const ra: string[] = [];
  const soLieu = /(^|[^\p{L}])(hon |gan |tren |da co )?\d[\d.,]*\s*(k|n|nghin|ngan|trieu|tr|m)?\+?\s*(luot xem|luot thich|view|like|nguoi theo doi|follower|follow|sub|subscriber|nguoi dang ky|hoc vien|nguoi hoc|nguoi dung|ban hoc|khoa hoc|khoa|bai hoc|bai giang|video|tap)(?![\p{L}])/u;
  if (soLieu.test(s)) ra.push('Có vẻ đang khoe số liệu (lượt xem / người theo dõi / số khoá, bài, video…) — bỏ con số đi.');
  if (/(ra truong|tot nghiep|xin viec|tim viec|kiem viec|\bojt\b|thuc tap|internship|phong van|\bcv\b|hoc bong|big ?tech)/.test(s)) ra.push('Nhắc mục tiêu / hoàn cảnh cá nhân (ra trường, xin việc, OJT…) — chỉ nói về nội dung video.');
  if (/(^|[^\p{L}])(tôi|tớ|tui)(?![\p{L}])/iu.test(chuVao.normalize('NFC'))) ra.push('Xưng "tôi/tớ/tui" — giọng kênh xưng "mình".');
  return ra;
}

/** Kiểm cả bài (mọi nền tảng đang bật), gộp trùng. */
export function kiemCaBai(b: BaiDang): string[] {
  const ra = new Set<string>();
  for (const nt of NEN_TANG) {
    const p = b.nenTang[nt];
    if (!p.bat) continue;
    for (const c of kiemGiongThuongHieu(`${p.noiDung.tieuDe}\n${p.noiDung.moTa}\n${p.noiDung.hashtag.join(' ')}`)) ra.add(`${TEN_NEN_TANG[nt]}: ${c}`);
  }
  return [...ra];
}

// ── Chú thích cuối cùng + AI ──

/** Chữ thật sự gửi lên: YouTube = mô tả + hashtag; còn lại = chú thích (mô tả + hashtag), cắt theo giới hạn. */
export function chuThich(nt: NenTang, nd: NoiDung): string {
  const tag = nd.hashtag.join(' ');
  const s = [nd.moTa.trim(), tag].filter(Boolean).join('\n\n');
  if (nt === 'cuongthai') return [nd.tieuDe.trim(), s].filter(Boolean).join('\n\n').slice(0, 10000);
  return nt === 'youtube' || nt === 'facebook' ? s : s.slice(0, 2200);
}

export interface DuLieuPrompt {
  kenh: string;
  nguoi: string;
  tenVideo: string;
  thoiLuong: number | null;
  doc: boolean;
  shorts: boolean;
  transcript: string;
  goi?: { tieuDe: string[]; moTa: string; hashtag: string[] } | null;
  nenTang: NenTang[];
}

/** Prompt cho MỘT lượt model ngắn (claude -p, không công cụ) ⇒ JSON nội dung riêng từng nền tảng. */
export function promptVietNhap(d: DuLieuPrompt): string {
  const huong: Record<NenTang, string> = {
    youtube: `youtube: {"tieuDe": ≤ 70 ký tự, từ khoá chính ở đầu${d.shorts ? ', video là Shorts' : ''}; "moTa": 3–6 câu, dòng đầu là câu móc; "hashtag": 5–10}`,
    facebook: 'facebook: {"tieuDe": ≤ 80 ký tự; "moTa": 2–4 câu kể chuyện ngắn; "hashtag": 3–6}',
    instagram: 'instagram: {"moTa": 1–3 câu ngắn, dòng đầu móc; "hashtag": 8–15 (≤ 30)}',
    tiktok: 'tiktok: {"moTa": 1–2 câu thật ngắn, giọng nói chuyện; "hashtag": 4–8}',
    cuongthai: 'cuongthai: {"tieuDe": ≤ 80 ký tự (dòng đầu bài viết trên trang cá nhân); "moTa": 3–6 câu: video nói về gì, mình rút ra điều gì; "hashtag": 2–5}',
  };
  return [
    `Bạn viết chữ đăng bài cho kênh "${d.kenh}" (chủ kênh: ${d.nguoi}). Viết tiếng Việt có dấu.`,
    'LUẬT GIỌNG (bắt buộc):',
    ...LUAT_GIONG.map((l) => `- ${l}`),
    '',
    `Video: "${d.tenVideo}"${d.thoiLuong ? `, dài ${Math.round(d.thoiLuong)} giây` : ''}, khung ${d.doc ? 'dọc 9:16' : 'ngang 16:9'}.`,
    d.goi ? `Gói đăng bài đã soạn trước (dùng làm gợi ý, có thể viết lại): tiêu đề ${JSON.stringify(d.goi.tieuDe)}; mô tả ${JSON.stringify(d.goi.moTa.slice(0, 600))}; hashtag ${JSON.stringify(d.goi.hashtag.slice(0, 15))}.` : '',
    `Transcript (lời trong video):\n"""\n${d.transcript.slice(0, 6000) || '(không có lời — dựa vào tên video)'}\n"""`,
    '',
    `Trả về DUY NHẤT một object JSON (không markdown, không giải thích) có các khoá: ${d.nenTang.join(', ')}. Mỗi khoá:`,
    ...d.nenTang.map((nt) => `- ${huong[nt]}`),
    'Hashtag không dấu cách, có thể có dấu tiếng Việt hoặc không; không lặp.',
  ].filter((x) => x !== '').join('\n');
}

/** Đọc JSON model trả (có thể kèm chữ thừa / khối ```) ⇒ nội dung từng nền tảng đã chuẩn hoá. */
export function docKetQuaAi(chuVao: string, nenTang: NenTang[]): Partial<Record<NenTang, Omit<NoiDung, 'anhBia'>>> | null {
  const s = chuVao.replace(/```(?:json)?/g, '');
  const a = s.indexOf('{');
  const z = s.lastIndexOf('}');
  if (a < 0 || z <= a) return null;
  let o: Record<string, unknown>;
  try { o = JSON.parse(s.slice(a, z + 1)) as Record<string, unknown>; } catch { return null; }
  const ra: Partial<Record<NenTang, Omit<NoiDung, 'anhBia'>>> = {};
  for (const nt of nenTang) {
    const v = o[nt];
    if (!v || typeof v !== 'object') continue;
    const nd = chuanHoaNoiDung(v);
    ra[nt] = {
      tieuDe: nt === 'youtube' ? nd.tieuDe.replace(/[<>]/g, '').slice(0, 100) : nd.tieuDe.slice(0, 120),
      moTa: nt === 'youtube' ? nd.moTa.replace(/[<>]/g, '') : nd.moTa,
      hashtag: nd.hashtag.slice(0, nt === 'instagram' ? 30 : 15),
    };
  }
  return Object.keys(ra).length ? ra : null;
}

// ── launchd (đăng bù khi Mac mở lại) ──

export const NHAN_LAUNCHD_DANG_BAI = 'com.cuonghoangdev.ctlt.dang-bai';
const xml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * LaunchAgent: chạy app với `--dang-bai` mỗi `chuKyGiay` (mặc định 10 phút) và lúc đăng nhập (RunAtLoad). Mac ngủ
 * qua mốc ⇒ launchd chạy bù MỘT lần khi thức dậy ⇒ bài IG / TikTok quá giờ được đăng bù. Ưu tiên thấp như hàng đêm.
 */
export function taoPlistDangBai(o: { nhan: string; lenh: string[]; moiTruong?: Record<string, string>; chuKyGiay?: number; nhatKy: string }): string {
  const mt = Object.entries(o.moiTruong ?? {});
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">',
    '<plist version="1.0">',
    '<dict>',
    `  <key>Label</key><string>${xml(o.nhan)}</string>`,
    '  <key>ProgramArguments</key>',
    '  <array>',
    ...o.lenh.map((x) => `    <string>${xml(x)}</string>`),
    '  </array>',
    ...(mt.length ? ['  <key>EnvironmentVariables</key>', '  <dict>', ...mt.map(([k, v]) => `    <key>${xml(k)}</key><string>${xml(v)}</string>`), '  </dict>'] : []),
    `  <key>StartInterval</key><integer>${Math.max(300, Math.round(o.chuKyGiay ?? 600))}</integer>`,
    '  <key>RunAtLoad</key><true/>',
    '  <key>ProcessType</key><string>Background</string>',
    '  <key>LowPriorityIO</key><true/>',
    '  <key>Nice</key><integer>10</integer>',
    `  <key>StandardOutPath</key><string>${xml(o.nhatKy)}</string>`,
    `  <key>StandardErrorPath</key><string>${xml(o.nhatKy)}</string>`,
    '</dict>',
    '</plist>',
    '',
  ].join('\n');
}

// ── Che bí mật ──

/** Che token / mã / secret trong chuỗi trước khi ghi log hay trả lỗi lên giao diện. */
export function cheBiMat(s: string): string {
  return s
    .replace(/((?:access_token|refresh_token|client_secret|code_verifier|fb_exchange_token|input_token|code|token)"?\s*[=:]\s*"?)([^&\s",}]+)/gi, '$1***')
    .replace(/(Bearer|OAuth)\s+[A-Za-z0-9._~+/=-]+/g, '$1 ***')
    .replace(/\bya29\.[A-Za-z0-9._-]+/g, '***')
    .replace(/\bEAA[A-Za-z0-9]{20,}/g, '***');
}
