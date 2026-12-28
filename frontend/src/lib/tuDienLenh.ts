/**
 * ⌨️ Từ điển lệnh (30/11/2026) — kiểu dữ liệu, gọi API, tìm kiếm tại trình duyệt, lưu "đã lưu / đã học" (localStorage).
 * API: `GET /api/v1/tu-dien-lenh/*` (backend `src/routes/tuDienLenh.routes.ts`). Hàm tìm là bản sao của
 * `src/services/tuDienLenh/tuDienLenhThuan.ts` (frontend không import được mã backend) — sửa một bên thì sửa cả bên kia.
 */

export type HeDieuHanh = 'linux' | 'macos' | 'windows';
export type MucDo = 'co-ban' | 'trung-cap' | 'chuyen-gia';

export interface TuyChonLenh { co: string; giai: string }
export interface ViDuLenh { tieuDe: string; lenh: string; giai: string; ketQua?: string }
export interface LoiLenh { loi: string; nguyenNhan?: string; sua: string }
export interface CanhBaoLenh { muc: 'nguy-hiem' | 'can-than'; noiDung: string }
export interface BaiHocLienKet { khoa: string; tenKhoa: string; bai?: string; tenBai?: string; url: string }

export interface Lenh {
  slug: string; ten: string; nhom: string; hdh: HeDieuHanh[]; muc: MucDo;
  tomTat: string; moTa: string; lienTuong?: string; cuPhap: string[];
  tuyChon: TuyChonLenh[]; viDu: ViDuLenh[]; loiHayGap: LoiLenh[]; canhBao: CanhBaoLenh[];
  meo?: string[]; khacBiet?: string; lienQuan: string[]; muonLam: string[]; tuKhoa: string[];
  /** Danh mục con trong nhóm hub (vd "Cài thư viện" → `python`). */
  danhMuc?: string;
  /** Nhóm phụ — lệnh cũng hiện ở các nhóm này. */
  nhomPhu?: string[];
}
export interface DanhMucNhom { id: string; ten: string; icon?: string; moTa?: string }
export interface NhomLenh { id: string; ten: string; icon: string; moTa: string; thuTu: number; so: number; danhMuc?: DanhMucNhom[]; xepTheoHdh?: boolean }
export interface MucChiMuc {
  slug: string; ten: string; nhom: string; hdh: HeDieuHanh[]; muc: MucDo; tomTat: string;
  muonLam: string[]; tuKhoa: string[]; nguyHiem: boolean; viDu: string; danhMuc?: string; nhomPhu?: string[];
}

/** Lệnh có thuộc nhóm `id` không — nhóm chính HOẶC nhóm phụ (bản sao của backend `thuocNhom`). */
export function thuocNhom(m: { nhom: string; nhomPhu?: string[] }, id: string): boolean {
  return m.nhom === id || !!m.nhomPhu?.includes(id);
}
export interface ChiMucTuDien { phienBan: string; nhom: NhomLenh[]; lenh: MucChiMuc[]; lenhCuaNgay: string | null }
export interface ChiTietLenh {
  lenh: Lenh; nhom: NhomLenh | null;
  /** Nhóm phụ + danh mục con (backend từ 08/12/2026; bản cũ không có ⇒ tuỳ chọn). */
  nhomPhu?: NhomLenh[]; danhMuc?: (DanhMucNhom & { nhom: string }) | null; lienQuan: MucChiMuc[]; baiHoc: BaiHocLienKet[];
  truoc: MucChiMuc | null; sau: MucChiMuc | null;
}

/** Các lệnh một bài học gõ tới; `khoaCoLenh` = khoá này có dạy lệnh hay không. */
export interface LenhCuaBai { khoaCoLenh: boolean; lenh: MucChiMuc[] }

/** Dấu nhắc terminal hợp với lệnh: PowerShell `PS>`, cmd `>`, còn lại `$`. */
export function nhacCuaMuc(m: { nhom: string; nhomPhu?: string[]; hdh: HeDieuHanh[] }): string {
  if (thuocNhom(m, 'cmd')) return '>';
  if (thuocNhom(m, 'powershell') || (m.hdh.length === 1 && m.hdh[0] === 'windows')) return 'PS>';
  return '$';
}

export const TEN_HDH: Record<HeDieuHanh, string> = { linux: 'Linux', macos: 'macOS', windows: 'Windows' };
export const TEN_MUC: Record<MucDo, string> = { 'co-ban': 'Cơ bản', 'trung-cap': 'Trung cấp', 'chuyen-gia': 'Chuyên gia' };

// ───────────────────────── API ─────────────────────────

async function layJson<T>(duong: string, base = ''): Promise<T> {
  const r = await fetch(`${base}/api/v1/tu-dien-lenh${duong}`, { headers: { accept: 'application/json' } });
  if (!r.ok) throw new Error(r.status === 404 ? 'KHONG_CO' : `HTTP ${r.status}`);
  const j = await r.json();
  return j.data as T;
}
export const apiTuDien = {
  chiMuc: (base?: string) => layJson<ChiMucTuDien>('/chi-muc', base),
  lenh: (slug: string, base?: string) => layJson<ChiTietLenh>(`/lenh/${encodeURIComponent(slug)}`, base),
  bai: (khoa: string, bai: string) => layJson<LenhCuaBai>(`/bai/${encodeURIComponent(khoa)}/${encodeURIComponent(bai)}`),
};

// ───────────────────────── tìm kiếm ─────────────────────────

export function chuanHoa(s: string): string {
  return String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd')
    .toLowerCase().replace(/\s+/g, ' ').trim();
}

/** Từ đệm tiếng Việt (đã bỏ dấu) — "tôi muốn xem IP của máy" chỉ giữ "xem ip may". */
const TU_DEM = new Set(['toi', 'minh', 'muon', 'cua', 'la', 'cho', 'cach', 'lam', 'sao', 'nao', 'the', 'nhu', 'va', 'de', 'voi',
  'mot', 'cac', 'nhung', 'duoc', 'bang', 'trong', 'khi', 'thi', 'ma', 'khong', 'gi', 'hay', 'nay', 'do', 'ra', 'vao', 'len', 'vua', 'roi', 'giup', 'ai', 'biet']);
/** Tiền tố "họ lệnh" — câu tìm không nhắc tới họ đó thì lệnh con của họ xếp sau lệnh chung (xem log ⇒ tail trước docker logs). */
const HO_LENH = new Set(['docker', 'kubectl', 'helm', 'git', 'gh', 'npm', 'aws', 'az', 'gcloud', 'terraform', 'ollama', 'prisma', 'brew',
  'pip', 'uv', 'claude', 'hf', 'openssl', 'gpg', 'redis-cli', 'ssh', 'ip', 'curl', 'python', 'node', 'nginx']);
const tach = (s: string) => ` ${chuanHoa(s).replace(/[^a-z0-9]+/g, ' ').trim()} `;
/**
 * Khớp từ. Từ NGẮN (< 4 ký tự) phải khớp nguyên từ (cho phép số nhiều "-s"): trước 21/12/2026 khớp tiền tố ⇒ "log" ăn cả
 * "loginctl"/"logind", câu "xem log mới nhất" đẩy loginctl lên thứ 3 trên cả journalctl. Từ dài vẫn khớp tiền tố ("journ").
 */
const coTu = (vb: string, t: string) => (t.length >= 4 ? vb.includes(` ${t}`) : vb.includes(` ${t} `) || vb.includes(` ${t}s `));

/** Điểm khớp của MỘT mục với câu tìm (đã chuẩn hoá). 0 = không khớp. */
export function diemKhop(m: MucChiMuc, q: string): number {
  if (!q) return 1;
  const ten = chuanHoa(m.ten);
  const tenT = tach(m.ten);
  const tkT = tach(m.tuKhoa.join(' | '));
  const ml = m.muonLam.map(chuanHoa);
  const mlT = tach(m.muonLam.join(' | '));
  const ttT = tach(m.tomTat);
  const slugT = ` ${m.slug.replace(/-/g, ' ')} `;
  let d = 0;
  if (ten === q || m.slug === q.replace(/\s+/g, '-')) d += 1000;
  else if (ten.startsWith(q)) d += 400 - Math.min(ten.length, 100);
  if (ml.some((x) => x.includes(q))) d += 150;
  const tatCa = tach(q).trim().split(' ').filter(Boolean);
  const loc = tatCa.filter((t) => !TU_DEM.has(t));
  const tu = loc.length ? loc : tatCa;
  let khop = 0;
  for (const t of tu) {
    let co = false;
    if (coTu(tenT, t) || coTu(slugT, t)) { d += 40; co = true; }
    if (coTu(tkT, t)) { d += 20; co = true; }
    if (coTu(mlT, t)) { d += 18; co = true; }
    if (coTu(ttT, t)) { d += 6; co = true; }
    if (co) khop++;
  }
  // Câu dài (≥ 4 từ) cho thiếu 2 từ: "xem log mới nhất" vẫn ra journalctl ("xem log lỗi gần đây") — điểm thấp hơn tail nên không đẩy tail xuống.
  const can = tu.length >= 4 ? tu.length - 2 : tu.length >= 3 ? tu.length - 1 : tu.length;
  if (khop < can && d < 150) return 0;
  d += 25 * khop;
  const ho = ten.split(' ')[0];
  if (ten.includes(' ') && HO_LENH.has(ho) && !tu.includes(ho) && d < 1000) d -= 45;
  d += m.muc === 'co-ban' ? 12 : m.muc === 'trung-cap' ? 5 : 0;
  return Math.max(d, 1);
}

export interface BoLoc { nhom?: string; hdh?: string; muc?: string; chiLuu?: Set<string> | null }

export function timLenh(ds: MucChiMuc[], qGoc: string, loc: BoLoc = {}): MucChiMuc[] {
  const q = chuanHoa(qGoc).slice(0, 120);
  const qua = ds.filter((m) => (!loc.nhom || thuocNhom(m, loc.nhom))
    && (!loc.hdh || m.hdh.includes(loc.hdh as HeDieuHanh))
    && (!loc.muc || m.muc === loc.muc)
    && (!loc.chiLuu || loc.chiLuu.has(m.slug)));
  if (!q) return qua;
  return qua.map((m) => ({ m, d: diemKhop(m, q) })).filter((x) => x.d > 0)
    .sort((a, b) => b.d - a.d || a.m.ten.localeCompare(b.m.ten)).map((x) => x.m);
}

// ───────────────────────── tô màu dòng lệnh ─────────────────────────

export type LoaiManh = 'lenh' | 'co' | 'chuoi' | 'bien' | 'toan' | 'chu' | 'ghi' | 'so' | 'khoang';
export interface Manh { loai: LoaiManh; t: string }

/** Tách một dòng lệnh thành mảnh để tô màu kiểu terminal. Không phải trình phân tích shell — chỉ để đọc dễ. */
export function toMauDong(dong: string): Manh[] {
  const kq: Manh[] = [];
  const re = /(\s+)|(#.*$)|("(?:[^"\\]|\\.)*"?|'[^']*'?)|(\$\{[^}]*\}|\$[A-Za-z_][A-Za-z0-9_:]*|\$\(|%[A-Za-z_]+%)|(\|\||&&|\||;|>>|2>&1|2>|>|<<-?|<|&)|(--?[A-Za-z0-9][\w-]*(?:=[^\s]*)?|\/[a-zA-Z?]+(?=\s|$))|(\d+(?:\.\d+)?(?=\s|$))|([^\s"'|;&<>]+)/g;
  let dauCum = true;
  let m: RegExpExecArray | null;
  while ((m = re.exec(dong))) {
    if (m[1]) kq.push({ loai: 'khoang', t: m[1] });
    else if (m[2]) {
      // "#" ngay đầu từ mới tính là chú thích; giữa từ (vd. URL có #) thì không.
      kq.push({ loai: 'ghi', t: m[2] });
    } else if (m[3]) { kq.push({ loai: 'chuoi', t: m[3] }); dauCum = false; }
    else if (m[4]) { kq.push({ loai: 'bien', t: m[4] }); if (m[4] !== '$(') dauCum = false; else dauCum = true; }
    else if (m[5]) { kq.push({ loai: 'toan', t: m[5] }); dauCum = /^(\|\||&&|\||;|&)$/.test(m[5]); }
    else if (m[6] && !dauCum) kq.push({ loai: 'co', t: m[6] });
    else if (m[7] && !dauCum) kq.push({ loai: 'so', t: m[7] });
    else {
      const t = m[6] || m[7] || m[8] || '';
      if (dauCum && /^(sudo|time|nohup|npx|env|exec|doas)$/.test(t)) kq.push({ loai: 'lenh', t });
      else if (dauCum) { kq.push({ loai: 'lenh', t }); dauCum = false; }
      else kq.push({ loai: 'chu', t });
    }
  }
  return kq;
}

// ───────────────────────── lưu ở máy (localStorage) ─────────────────────────

const KHOA_LUU = 'tdl:da-luu';
const KHOA_HOC = 'tdl:da-hoc';
const KHOA_GAN = 'tdl:gan-day';
const SU_KIEN = 'tdl:doi';

function docTap(k: string): string[] {
  if (typeof window === 'undefined') return [];
  try { const v = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []; } catch { return []; }
}
function ghiTap(k: string, v: string[]) {
  try { localStorage.setItem(k, JSON.stringify(v.slice(0, 500))); window.dispatchEvent(new Event(SU_KIEN)); } catch { /* chế độ riêng tư / đầy */ }
}
export const soTay = {
  daLuu: () => docTap(KHOA_LUU),
  daHoc: () => docTap(KHOA_HOC),
  ganDay: () => docTap(KHOA_GAN),
  doiLuu(slug: string) { const s = docTap(KHOA_LUU); ghiTap(KHOA_LUU, s.includes(slug) ? s.filter((x) => x !== slug) : [slug, ...s]); },
  doiHoc(slug: string) { const s = docTap(KHOA_HOC); ghiTap(KHOA_HOC, s.includes(slug) ? s.filter((x) => x !== slug) : [slug, ...s]); },
  daXem(slug: string) { ghiTap(KHOA_GAN, [slug, ...docTap(KHOA_GAN).filter((x) => x !== slug)].slice(0, 12)); },
  SU_KIEN,
};

/** Câu hỏi điền sẵn cho CuongMini — đủ ngữ cảnh để trả lời đúng lệnh, HĐH. */
export function cauHoiCuongMini(l: Pick<Lenh, 'ten' | 'hdh' | 'cuPhap' | 'tomTat'>, y: 'giai-thich' | 'vi-du' | 'loi' | 'tu-do', them?: string): string {
  const dau = `Mình đang tra lệnh \`${l.ten}\` (${l.hdh.map((h) => TEN_HDH[h]).join(', ')}) trong Từ điển lệnh của cuongthai.com — "${l.tomTat}". Cú pháp: \`${l.cuPhap[0] ?? l.ten}\`.`;
  if (y === 'giai-thich') return `${dau}\nGiải thích lệnh này cho người mới: nó làm gì bên trong, khi nào nên dùng, khi nào KHÔNG nên dùng.`;
  if (y === 'vi-du') return `${dau}\nCho mình 3 tình huống thực tế ở công ty (kèm lệnh đầy đủ và giải thích từng phần của lệnh).`;
  if (y === 'loi') return `${dau}\nMình chạy và gặp lỗi sau, sửa thế nào?\n`;
  return `${dau}\n${them ?? ''}`;
}
