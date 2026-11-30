/**
 * ⌨️ TỪ ĐIỂN LỆNH (30/11/2026) — phần THUẦN (không đọc đĩa, không Express): kiểu dữ liệu, chuẩn hoá tiếng Việt, chỉ mục,
 * tìm kiếm có xếp hạng, "lệnh của ngày". Dữ liệu: `content/tu-dien-lenh/<nhom>.json` (xem `tuDienLenh.ts`).
 * Test: `npx tsx --test src/services/tuDienLenh/tuDienLenh.test.ts`.
 */

export type HeDieuHanh = 'linux' | 'macos' | 'windows';
export type MucDo = 'co-ban' | 'trung-cap' | 'chuyen-gia';

export interface TuyChonLenh { co: string; giai: string }
export interface ViDuLenh { tieuDe: string; lenh: string; giai: string; ketQua?: string }
export interface LoiLenh { loi: string; nguyenNhan?: string; sua: string }
export interface CanhBaoLenh { muc: 'nguy-hiem' | 'can-than'; noiDung: string }
export interface BaiHocLienKet { khoa: string; tenKhoa: string; bai?: string; tenBai?: string; url: string }

export interface Lenh {
  slug: string;
  ten: string;
  nhom: string;
  hdh: HeDieuHanh[];
  muc: MucDo;
  tomTat: string;
  moTa: string;
  lienTuong?: string;
  cuPhap: string[];
  tuyChon: TuyChonLenh[];
  viDu: ViDuLenh[];
  loiHayGap: LoiLenh[];
  canhBao: CanhBaoLenh[];
  meo?: string[];
  khacBiet?: string;
  lienQuan: string[];
  muonLam: string[];
  tuKhoa: string[];
}

export interface NhomLenh { id: string; ten: string; icon: string; moTa: string; thuTu: number }

/** Mục gọn cho danh sách / tìm kiếm (trang chủ từ điển tải MỘT lần, tìm ngay ở trình duyệt). */
export interface MucChiMuc {
  slug: string;
  ten: string;
  nhom: string;
  hdh: HeDieuHanh[];
  muc: MucDo;
  tomTat: string;
  muonLam: string[];
  tuKhoa: string[];
  /** Có cảnh báo "nguy-hiem" ⇒ huy hiệu đỏ ở danh sách. */
  nguyHiem: boolean;
  /** Ví dụ đầu tiên — hiện như dòng terminal trên thẻ. */
  viDu: string;
}

export interface KhoTuDien {
  phienBan: string;
  nhom: NhomLenh[];
  lenh: Lenh[];
  /** slug lệnh → bài học/khoá trên web nhắc tới lệnh đó (sinh bằng scripts/tu-dien-lenh/lien-ket-bai-hoc.mjs). */
  baiHoc: Record<string, BaiHocLienKet[]>;
}

export const HDH: HeDieuHanh[] = ['linux', 'macos', 'windows'];
export const MUC: MucDo[] = ['co-ban', 'trung-cap', 'chuyen-gia'];

/** Bỏ dấu tiếng Việt + chữ thường + gom khoảng trắng: "Xem LOG mới nhất" → "xem log moi nhat". */
export function chuanHoa(s: string): string {
  return String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function chiMucCua(l: Lenh): MucChiMuc {
  return {
    slug: l.slug,
    ten: l.ten,
    nhom: l.nhom,
    hdh: l.hdh,
    muc: l.muc,
    tomTat: l.tomTat,
    muonLam: l.muonLam,
    tuKhoa: l.tuKhoa,
    nguyHiem: l.canhBao.some((c) => c.muc === 'nguy-hiem'),
    viDu: l.viDu[0]?.lenh ?? l.cuPhap[0] ?? l.ten,
  };
}

export interface BoLoc { nhom?: string; hdh?: string; muc?: string }

/** Từ đệm tiếng Việt (đã bỏ dấu) — "tôi muốn xem IP của máy" chỉ giữ "xem ip may". */
const TU_DEM = new Set(['toi', 'minh', 'muon', 'cua', 'la', 'cho', 'cach', 'lam', 'sao', 'nao', 'the', 'nhu', 'va', 'de', 'voi',
  'mot', 'cac', 'nhung', 'duoc', 'bang', 'trong', 'khi', 'thi', 'ma', 'khong', 'gi', 'hay', 'nay', 'do', 'ra', 'vao', 'len', 'vua', 'roi', 'giup', 'ai', 'biet']);
/** Tiền tố "họ lệnh" — câu tìm không nhắc tới họ đó thì lệnh con của họ xếp sau lệnh chung (xem log ⇒ tail trước docker logs). */
const HO_LENH = new Set(['docker', 'kubectl', 'helm', 'git', 'gh', 'npm', 'aws', 'az', 'gcloud', 'terraform', 'ollama', 'prisma', 'brew',
  'pip', 'uv', 'claude', 'hf', 'openssl', 'gpg', 'redis-cli', 'ssh', 'ip', 'curl', 'python', 'node', 'nginx']);
const tach = (s: string) => ` ${chuanHoa(s).replace(/[^a-z0-9]+/g, ' ').trim()} `;
const coTu = (vb: string, t: string) => vb.includes(` ${t}`);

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
  const can = tu.length >= 3 ? tu.length - 1 : tu.length;
  if (khop < can && d < 150) return 0;
  d += 25 * khop;
  const ho = ten.split(' ')[0];
  if (ten.includes(' ') && HO_LENH.has(ho) && !tu.includes(ho) && d < 1000) d -= 45;
  d += m.muc === 'co-ban' ? 12 : m.muc === 'trung-cap' ? 5 : 0;
  return Math.max(d, 1);
}

export function timLenh(ds: MucChiMuc[], qGoc: string, loc: BoLoc = {}, tran = 60): MucChiMuc[] {
  const q = chuanHoa(qGoc).slice(0, 120);
  const qua = ds.filter((m) =>
    (!loc.nhom || m.nhom === loc.nhom)
    && (!loc.hdh || m.hdh.includes(loc.hdh as HeDieuHanh))
    && (!loc.muc || m.muc === loc.muc));
  if (!q) return qua.slice(0, tran);
  return qua
    .map((m) => ({ m, d: diemKhop(m, q) }))
    .filter((x) => x.d > 0)
    .sort((a, b) => b.d - a.d || a.m.ten.localeCompare(b.m.ten))
    .slice(0, tran)
    .map((x) => x.m);
}

/** Ngày theo giờ Việt Nam (YYYY-MM-DD). */
export function ngayVN(t = new Date()): string {
  return new Date(t.getTime() + 7 * 3600_000).toISOString().slice(0, 10);
}

/** "Lệnh của ngày": cố định trong một ngày (giờ VN), đổi mỗi ngày, chỉ chọn lệnh cơ bản/trung cấp không nguy hiểm. */
export function lenhCuaNgay(ds: MucChiMuc[], ngay = ngayVN()): MucChiMuc | null {
  const ung = ds.filter((m) => m.muc !== 'chuyen-gia' && !m.nguyHiem);
  const nguon = ung.length ? ung : ds;
  if (!nguon.length) return null;
  let h = 2166136261;
  for (const ch of ngay) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return [...nguon].sort((a, b) => a.slug.localeCompare(b.slug))[(h >>> 0) % nguon.length];
}

/** Kiểm một mục lệnh — trả danh sách lỗi (rỗng = hợp lệ). Dùng ở test + script soát dữ liệu. */
export function kiemLenh(l: Lenh, nhomHopLe: Set<string>): string[] {
  const loi: string[] = [];
  const la = (v: unknown) => typeof v === 'string' && v.trim().length > 0;
  if (!/^[a-z0-9][a-z0-9-]*$/.test(l.slug ?? '')) loi.push('slug sai dạng');
  if (!la(l.ten)) loi.push('thiếu ten');
  if (!nhomHopLe.has(l.nhom)) loi.push(`nhom lạ: ${l.nhom}`);
  if (!Array.isArray(l.hdh) || !l.hdh.length || l.hdh.some((h) => !HDH.includes(h))) loi.push('hdh sai');
  if (!MUC.includes(l.muc)) loi.push('muc sai');
  if (!la(l.tomTat)) loi.push('thiếu tomTat');
  if (!la(l.moTa)) loi.push('thiếu moTa');
  if (!Array.isArray(l.cuPhap) || !l.cuPhap.length) loi.push('thiếu cuPhap');
  if (!Array.isArray(l.tuyChon)) loi.push('tuyChon phải là mảng');
  else if (l.tuyChon.some((t) => !la(t.co) || !la(t.giai))) loi.push('tuyChon thiếu co/giai');
  if (!Array.isArray(l.viDu) || l.viDu.length < 2) loi.push('cần ≥ 2 ví dụ');
  else if (l.viDu.some((v) => !la(v.lenh) || !la(v.giai))) loi.push('viDu thiếu lenh/giai');
  if (!Array.isArray(l.loiHayGap)) loi.push('loiHayGap phải là mảng');
  if (!Array.isArray(l.canhBao) || l.canhBao.some((c) => !['nguy-hiem', 'can-than'].includes(c.muc) || !la(c.noiDung))) loi.push('canhBao sai');
  if (!Array.isArray(l.lienQuan)) loi.push('lienQuan phải là mảng');
  if (!Array.isArray(l.muonLam) || !l.muonLam.length) loi.push('thiếu muonLam');
  if (!Array.isArray(l.tuKhoa)) loi.push('tuKhoa phải là mảng');
  return loi;
}
