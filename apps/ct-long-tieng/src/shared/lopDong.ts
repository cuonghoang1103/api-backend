/**
 * Lớp HOẠT HÌNH LOTTIE và lớp MÔ HÌNH 3D (glTF .glb) — phần THUẦN (không DOM, không three.js, không lottie-web):
 * kiểu dữ liệu, chuẩn hoá, kiểm tệp, và thời gian trong hoạt hình ở giây r của lớp.
 *
 * Cả hai là LỚP ẢNH (`LopAnh`) có tệp tài nguyên đuôi `.json` / `.glb` + trường `lottie` / `moHinh`. Khung xem và bản
 * xuất gọi cùng các hàm ở đây để ra CÙNG một khung hình ở cùng một giây (không đồng hồ thật, không requestAnimationFrame).
 *
 * Thời gian r luôn là giây tính từ đầu lớp.
 */

export interface LopLottie {
  /** Hệ số tốc độ 0,1..5. */
  tocDo: number;
  /** Lặp lại suốt thời gian lớp hiện; tắt ⇒ chạy một lần rồi đứng ở khung cuối. */
  lap: boolean;
  /** Độ dài một vòng (giây, ở tốc độ 1) — app ghi lúc chèn; 0 = chưa biết (coi như động suốt lớp). */
  dai: number;
}

export interface LopMoHinh {
  /** Tệp có hoạt hoạ glTF (animations) và đang cho chạy. */
  coHoatHinh: boolean;
  /** Hệ số tốc độ hoạt hoạ 0..5 (0 = đứng ở tư thế đầu). */
  tocDo: number;
  lap: boolean;
  /** Độ dài clip hoạt hoạ đang chọn (giây); 0 = chưa biết (coi như động suốt lớp). */
  dai: number;
  /**
   * Clip hoạt hoạ đang chạy: TÊN clip trong tệp (vd "Run") hoặc CHỈ SỐ (0 = clip đầu của tệp). Bỏ trống = clip đầu
   * tiên có độ dài > 0 (cách cũ). Tên / chỉ số không có trong tệp ⇒ cũng về clip mặc định.
   */
  clip?: string | number;
  /** Danh sách clip của tệp theo thứ tự trong tệp (app ghi lúc chèn) — để chọn clip và biết độ dài từng clip. */
  dsClip?: ClipMoHinh[];
}

export interface ClipMoHinh { ten: string; dai: number }

export const laTepLottie = (tep: unknown): tep is string => typeof tep === 'string' && /\.json$/i.test(tep);
export const laTepMoHinh = (tep: unknown): tep is string => typeof tep === 'string' && /\.glb$/i.test(tep);

const kep = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const so = (v: unknown, md: number, a: number, b: number): number => (typeof v === 'number' && Number.isFinite(v) ? kep(v, a, b) : md);

export const LOTTIE_MAC_DINH: LopLottie = { tocDo: 1, lap: true, dai: 0 };
export const MO_HINH_MAC_DINH: LopMoHinh = { coHoatHinh: false, tocDo: 1, lap: true, dai: 0 };

export function chuanHoaLottie(v: unknown): LopLottie {
  const o = (typeof v === 'object' && v ? v : {}) as Record<string, unknown>;
  return { tocDo: so(o.tocDo, 1, 0.1, 5), lap: o.lap !== false, dai: so(o.dai, 0, 0, 3600) };
}

/** Tối đa số clip ghi vào lớp (tệp game có thể có hàng trăm — đủ cho chọn trong bảng / AI). */
export const TOI_DA_CLIP = 64;

function chuanHoaDsClip(v: unknown): ClipMoHinh[] | undefined {
  if (!Array.isArray(v)) return undefined;
  const ra: ClipMoHinh[] = [];
  for (const x of v.slice(0, TOI_DA_CLIP)) {
    const o = (typeof x === 'object' && x ? x : {}) as Record<string, unknown>;
    ra.push({ ten: typeof o.ten === 'string' ? o.ten.slice(0, 120) : '', dai: so(o.dai, 0, 0, 3600) });
  }
  return ra.length ? ra : undefined;
}

function chuanHoaClip(v: unknown): string | number | undefined {
  if (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < 1000) return v;
  if (typeof v === 'string' && v.trim()) return v.trim().slice(0, 120);
  return undefined;
}

/**
 * Chỉ số clip (trong `ds`, thứ tự của tệp) mà `clip` chọn: số ⇒ đúng chỉ số; chữ ⇒ trùng tên (rồi trùng không phân
 * biệt hoa thường); không chọn / không có ⇒ clip đầu tiên dài > 0. −1 nếu tệp không có clip nào chạy được.
 */
export function chonClipMoHinh(clip: string | number | undefined, ds: ReadonlyArray<ClipMoHinh>): number {
  if (typeof clip === 'number' && clip >= 0 && clip < ds.length) return clip;
  if (typeof clip === 'string') {
    const i = ds.findIndex((c) => c.ten === clip);
    if (i >= 0) return i;
    const t = clip.toLowerCase();
    const j = ds.findIndex((c) => c.ten.toLowerCase() === t);
    if (j >= 0) return j;
  }
  return ds.findIndex((c) => c.dai > 0);
}

/** Clip được chọn KHÔNG có trong danh sách clip đã biết của tệp ⇒ lời báo (kèm các clip có); không thì null. */
export function loiClipMoHinh(mh: { clip?: unknown; dsClip?: unknown }): string | null {
  const c = chuanHoaClip(mh.clip);
  const ds = chuanHoaDsClip(mh.dsClip);
  if (c === undefined || !ds) return null;
  const co = typeof c === 'number' ? c < ds.length : ds.some((x) => x.ten.toLowerCase() === c.toLowerCase());
  if (co) return null;
  return `Mô hình không có clip hoạt hoạ "${c}" (có: ${ds.map((x, i) => `${i} "${x.ten || 'không tên'}" ${Math.round(x.dai * 100) / 100}s`).join(', ')}).`;
}

export function chuanHoaMoHinh(v: unknown): LopMoHinh {
  const o = (typeof v === 'object' && v ? v : {}) as Record<string, unknown>;
  const ra: LopMoHinh = { coHoatHinh: o.coHoatHinh === true, tocDo: so(o.tocDo, 1, 0, 5), lap: o.lap !== false, dai: so(o.dai, 0, 0, 3600) };
  const clip = chuanHoaClip(o.clip);
  const ds = chuanHoaDsClip(o.dsClip);
  if (clip !== undefined) ra.clip = clip;
  if (ds) {
    ra.dsClip = ds;
    // Độ dài luôn là của CLIP ĐANG CHỌN ⇒ đổi clip thì bản xuất chia khung động đúng độ dài mới.
    const i = chonClipMoHinh(clip, ds);
    ra.dai = i >= 0 ? ds[i].dai : 0;
  } else if (clip !== undefined) {
    // Chọn clip mà chưa biết danh sách ⇒ chưa biết độ dài: 0 = coi như động suốt lớp (xuất an toàn, không đứng sớm).
    ra.dai = 0;
  }
  return ra;
}

/** Giây TRONG hoạt hình (độ dài `dai`) ở giây r của lớp: lặp ⇒ quay vòng, không lặp ⇒ dừng ngay trước mốc cuối. */
export function giayHoatHinh(tocDo: number, lap: boolean, dai: number, r: number): number {
  const s = Math.max(0, r) * tocDo;
  if (!(dai > 0)) return s;
  if (lap) { const x = s % dai; return x < 0 ? x + dai : x; }
  return Math.min(s, dai);
}

/**
 * Số khung Lottie (tính từ khung đầu `ip`, có phần lẻ) để `goToAndStop(khung, true)` ở giây r.
 * `tong` = số khung của tệp (op − ip), `fr` = khung/giây của tệp. Khung cuối vẽ được là `tong − 1`.
 */
export function khungLottie(lt: LopLottie, r: number, fr: number, tong: number): number {
  if (!(fr > 0) || !(tong > 0)) return 0;
  const s = giayHoatHinh(lt.tocDo, lt.lap, tong / fr, r);
  // Làm tròn 1/1000 khung: cùng một giây luôn ra cùng một khung dù sai số dấu phẩy động khác nhau giữa xem trước / xuất.
  const f = Math.round(s * fr * 1000) / 1000;
  return lt.lap ? (f >= tong ? 0 : f) : Math.min(f, Math.max(0, tong - 1));
}

/** Giây trong hoạt hoạ glTF ở giây r (không lặp ⇒ đứng ở tư thế cuối). */
export function giayMoHinh(mh: LopMoHinh, r: number): number {
  if (!mh.coHoatHinh || mh.tocDo <= 0) return 0;
  const s = giayHoatHinh(mh.tocDo, mh.lap, mh.dai, r);
  // Đúng mốc cuối thì AnimationMixer (LoopRepeat) quay về đầu ⇒ lùi một chút để đứng ở tư thế cuối.
  return !mh.lap && mh.dai > 0 ? Math.min(s, mh.dai - 1e-4) : s;
}

/** Khoảng (giây dựng) lớp đổi hình vì hoạt hình Lottie / hoạt hoạ glTF — `khoangDong` gộp thêm vào. */
export function khoangDongLopDong(l: { batDau: number; ketThuc: number; lottie?: LopLottie; moHinh?: LopMoHinh }): Array<[number, number]> {
  const ra: Array<[number, number]> = [];
  const a = l.batDau;
  const b = l.ketThuc;
  if (l.lottie) ra.push(l.lottie.lap || !(l.lottie.dai > 0) ? [a, b] : [a, Math.min(b, a + l.lottie.dai / l.lottie.tocDo)]);
  if (l.moHinh && l.moHinh.coHoatHinh && l.moHinh.tocDo > 0) {
    ra.push(l.moHinh.lap || !(l.moHinh.dai > 0) ? [a, b] : [a, Math.min(b, a + l.moHinh.dai / l.moHinh.tocDo)]);
  }
  return ra;
}

// ── Kiểm tệp Lottie ─────────────────────────────────────────────────────────

export interface ThongTinLottie { w: number; h: number; fr: number; ip: number; op: number; dai: number }

const laSo = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/**
 * Tệp JSON có phải Lottie (bodymovin) dùng được: có khung, kích thước, lớp; ảnh nhúng PHẢI là base64 (`data:image/…`)
 * — app không tải ảnh / font từ ngoài. Trả thông tin hoặc lời báo lỗi cho người dùng.
 */
export function kiemLottie(j: unknown): ThongTinLottie | { loi: string } {
  if (typeof j !== 'object' || j === null || Array.isArray(j)) return { loi: 'Tệp không phải hoạt hình Lottie.' };
  const o = j as Record<string, unknown>;
  if (!laSo(o.w) || !laSo(o.h) || !laSo(o.fr) || !laSo(o.ip) || !laSo(o.op) || !Array.isArray(o.layers)) return { loi: 'Tệp JSON không phải hoạt hình Lottie (thiếu w/h/fr/ip/op/layers).' };
  if (o.w < 1 || o.h < 1 || o.w > 8192 || o.h > 8192 || o.fr <= 0 || o.fr > 240 || o.op - o.ip < 1) return { loi: 'Hoạt hình Lottie có kích thước / số khung không hợp lệ.' };
  if ((o.op - o.ip) / o.fr > 600) return { loi: 'Hoạt hình Lottie dài quá 10 phút.' };
  for (const a of Array.isArray(o.assets) ? o.assets : []) {
    if (typeof a !== 'object' || a === null) continue;
    const x = a as Record<string, unknown>;
    if (Array.isArray(x.layers)) continue; // precomp
    if (typeof x.p === 'string' && !/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(x.p)) return { loi: 'Hoạt hình Lottie dùng ảnh ngoài tệp — chỉ nhận ảnh nhúng base64.' };
  }
  return { w: o.w, h: o.h, fr: o.fr, ip: o.ip, op: o.op, dai: (o.op - o.ip) / o.fr };
}

/**
 * Bản Lottie an toàn để đưa cho trình vẽ: ảnh không phải base64 bị bỏ đường dẫn, font bỏ nguồn tải (Google Fonts,
 * Typekit, tệp ngoài) ⇒ trình vẽ không bao giờ mở kết nối ra ngoài. SỬA TẠI CHỖ đối tượng vừa JSON.parse và trả lại nó.
 */
export function lamSachLottie<T>(j: T): T {
  const o = j as unknown as Record<string, unknown>;
  for (const a of Array.isArray(o.assets) ? o.assets : []) {
    if (typeof a !== 'object' || a === null) continue;
    const x = a as Record<string, unknown>;
    if (Array.isArray(x.layers) || typeof x.p !== 'string') continue;
    if (/^data:image\//i.test(x.p)) { x.e = 1; x.u = ''; } else { x.p = ''; x.u = ''; x.e = 1; }
  }
  const f = o.fonts as { list?: unknown } | undefined;
  if (f && Array.isArray(f.list)) {
    for (const x of f.list as Array<Record<string, unknown>>) {
      if (typeof x !== 'object' || x === null) continue;
      x.fPath = '';
      x.fOrigin = 'n';
      x.origin = 0;
    }
  }
  return j;
}

// ── Kiểm tệp .glb ───────────────────────────────────────────────────────────

export interface ThongTinGlb { coHoatHinh: boolean; soHoatHinh: number }

/** Phần mở rộng glTF app CHƯA đọc (cần bộ giải mã riêng) — tệp khai một trong số này ở `extensionsRequired` thì từ chối. */
const MO_RONG_CHUA_DOC = ['KHR_draco_mesh_compression', 'KHR_texture_basisu', 'EXT_meshopt_compression', 'EXT_texture_webp_ktx'];

/**
 * `.glb` (glTF 2.0 nhị phân) MỘT tệp: đúng chữ ký, mọi buffer / ảnh nằm trong tệp (không `uri` ngoài), không nén
 * Draco / KTX2 / meshopt. Trả thông tin hoặc lời báo lỗi.
 */
export function kiemGlb(b: Uint8Array): ThongTinGlb | { loi: string } {
  if (b.length < 20) return { loi: 'Tệp .glb rỗng hoặc hỏng.' };
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  if (dv.getUint32(0, true) !== 0x46546c67) return { loi: 'Tệp không phải mô hình .glb (glTF nhị phân).' };
  if (dv.getUint32(4, true) !== 2) return { loi: 'Chỉ nhận glTF 2.0 (.glb).' };
  const daiJson = dv.getUint32(12, true);
  if (dv.getUint32(16, true) !== 0x4e4f534a || 20 + daiJson > b.length) return { loi: 'Tệp .glb hỏng (thiếu khối JSON).' };
  let j: Record<string, unknown>;
  try { j = JSON.parse(new TextDecoder().decode(b.subarray(20, 20 + daiJson))) as Record<string, unknown>; } catch { return { loi: 'Tệp .glb hỏng (JSON không đọc được).' }; }
  const ds = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
  const can = [...ds(j.extensionsRequired), ...ds(j.extensionsUsed)].find((x) => MO_RONG_CHUA_DOC.includes(x));
  if (can) return { loi: `Mô hình dùng nén ${can.includes('draco') ? 'Draco' : can.includes('basisu') || can.includes('ktx') ? 'KTX2' : 'meshopt'} — app chưa đọc; xuất lại .glb không nén.` };
  const ngoai = (v: unknown) => (Array.isArray(v) ? v : []).some((x) => typeof x === 'object' && x !== null && typeof (x as { uri?: unknown }).uri === 'string' && !/^data:/i.test((x as { uri: string }).uri));
  if (ngoai(j.buffers) || ngoai(j.images)) return { loi: 'Mô hình tham chiếu tệp ngoài — chỉ nhận .glb một tệp, texture nhúng.' };
  const n = Array.isArray(j.animations) ? j.animations.length : 0;
  return { coHoatHinh: n > 0, soHoatHinh: n };
}
