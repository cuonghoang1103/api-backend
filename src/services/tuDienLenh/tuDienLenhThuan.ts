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
  /** Danh mục con trong nhóm "hub" có `danhMuc` (vd `cai-thu-vien` → `python`). Một lệnh thuộc tối đa MỘT hub. */
  danhMuc?: string;
  /** Nhóm PHỤ: lệnh cũng hiện ở các nhóm này (vd `npm install` — chính ở "Cài thư viện", phụ ở "Node.js & npm"). */
  nhomPhu?: string[];
}

/** Danh mục con của một nhóm (tiêu đề con + mục lục nhỏ trên trang nhóm). */
export interface DanhMucNhom { id: string; ten: string; icon?: string; moTa?: string }
export interface NhomLenh {
  id: string; ten: string; icon: string; moTa: string; thuTu: number;
  /** Danh mục con (nhóm "hub"). */
  danhMuc?: DanhMucNhom[];
  /** Trong mỗi danh mục con xếp lệnh theo HĐH (mọi HĐH → Linux → macOS → Windows) — hub "Xem & điều khiển máy". */
  xepTheoHdh?: boolean;
}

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
  danhMuc?: string;
  nhomPhu?: string[];
}

export interface KhoTuDien {
  phienBan: string;
  nhom: NhomLenh[];
  lenh: Lenh[];
  /** slug lệnh → bài học/khoá trên web nhắc tới lệnh đó (sinh bằng scripts/tu-dien-lenh/lien-ket-bai-hoc.mjs). */
  baiHoc: Record<string, BaiHocLienKet[]>;
  /** Chiều ngược lại: slug khoá → slug bài → các slug lệnh bài đó gõ, dùng nhiều đứng trước (cùng script sinh). */
  theoBai?: Record<string, Record<string, string[]>>;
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
    ...(l.danhMuc ? { danhMuc: l.danhMuc } : {}),
    ...(l.nhomPhu?.length ? { nhomPhu: l.nhomPhu } : {}),
  };
}

/** Lệnh có thuộc nhóm `id` không — nhóm chính HOẶC nhóm phụ. */
export function thuocNhom(m: { nhom: string; nhomPhu?: string[] }, id: string): boolean {
  return m.nhom === id || !!m.nhomPhu?.includes(id);
}

export interface BoLoc { nhom?: string; hdh?: string; muc?: string }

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

export function timLenh(ds: MucChiMuc[], qGoc: string, loc: BoLoc = {}, tran = 60): MucChiMuc[] {
  const q = chuanHoa(qGoc).slice(0, 120);
  const qua = ds.filter((m) =>
    (!loc.nhom || thuocNhom(m, loc.nhom))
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
  if (l.nhomPhu !== undefined) {
    if (!Array.isArray(l.nhomPhu) || l.nhomPhu.some((g) => !nhomHopLe.has(g) || g === l.nhom)) loi.push(`nhomPhu sai: ${JSON.stringify(l.nhomPhu)}`);
    else if (new Set(l.nhomPhu).size !== l.nhomPhu.length) loi.push('nhomPhu trùng');
  }
  if (l.danhMuc !== undefined && !/^[a-z0-9][a-z0-9-]*$/.test(l.danhMuc)) loi.push('danhMuc sai dạng');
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

/**
 * Kiểm CẢ kho (08/12/2026) — slug không trùng, khuôn từng lệnh, lienQuan trỏ lệnh có thật, và danh mục con:
 * nhóm có `danhMuc` (hub "Cài thư viện", "Xem & điều khiển máy") thì MỌI lệnh thuộc nhóm đó (chính hoặc phụ) phải có
 * `danhMuc` nằm trong danh sách của nhóm; một lệnh không được thuộc hai hub (một trường `danhMuc` không phục vụ hai nơi);
 * lệnh có `danhMuc` mà không thuộc hub nào ⇒ lỗi (danh mục mồ côi). Dùng ở test + `scripts/tu-dien-lenh/kiem-du-lieu.mjs`.
 */
export function kiemKho(kho: Pick<KhoTuDien, 'nhom' | 'lenh'>): string[] {
  const loi: string[] = [];
  const nhomHopLe = new Set(kho.nhom.map((g) => g.id));
  const slug = new Set<string>();
  for (const l of kho.lenh) {
    if (slug.has(l.slug)) loi.push(`${l.slug}: trùng slug`);
    slug.add(l.slug);
    for (const e of kiemLenh(l, nhomHopLe)) loi.push(`${l.slug}: ${e}`);
  }
  for (const l of kho.lenh) for (const s of l.lienQuan ?? []) if (!slug.has(s)) loi.push(`${l.slug}: lienQuan lạ ${s}`);
  const hub = kho.nhom.filter((g) => g.danhMuc?.length);
  for (const g of hub) {
    const ids = new Set(g.danhMuc!.map((d) => d.id));
    if (ids.size !== g.danhMuc!.length) loi.push(`nhóm ${g.id}: danhMuc trùng id`);
  }
  for (const l of kho.lenh) {
    const trong = hub.filter((g) => thuocNhom(l, g.id));
    if (trong.length > 1) loi.push(`${l.slug}: thuộc nhiều hub (${trong.map((g) => g.id).join(', ')})`);
    if (trong.length && !trong.some((g) => g.danhMuc!.some((d) => d.id === l.danhMuc))) loi.push(`${l.slug}: danhMuc "${l.danhMuc ?? ''}" không có trong nhóm ${trong[0].id}`);
    if (!trong.length && l.danhMuc) loi.push(`${l.slug}: có danhMuc nhưng không thuộc hub nào`);
  }
  return loi;
}
