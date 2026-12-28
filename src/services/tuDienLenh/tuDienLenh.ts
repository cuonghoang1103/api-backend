/**
 * ⌨️ TỪ ĐIỂN LỆNH (30/11/2026) — nạp dữ liệu tĩnh `content/tu-dien-lenh/` MỘT lần.
 *
 *   _nhom.json      — danh sách nhóm (id, ten, icon, moTa, thuTu, danhMuc? = danh mục con của nhóm "hub")
 *   <nhom>.json     — { "lenh": Lenh[] } của từng nhóm CHÍNH (Gemini soạn nháp → máy kiểm cờ với --help/man → Claude soát).
 *                     Lệnh có thể khai `nhomPhu` (cũng hiện ở nhóm khác) + `danhMuc` (danh mục con trong hub) — 08/12/2026.
 *   _lien-ket.json  — slug → bài học/khoá trên web nhắc lệnh đó (scripts/tu-dien-lenh/lien-ket-bai-hoc.mjs sinh)
 *   _bai-hoc.json   — khoá → bài → mọi lệnh bài đó gõ (cùng script) — ô "Lệnh trong bài này" của trang học
 *
 * Thiếu/hỏng tệp ⇒ kho rỗng (tuyến vẫn trả 200, không làm sập backend). Tuyến: `routes/tuDienLenh.routes.ts`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { NotFoundError } from '../../middleware/errorHandler.js';
import { logger } from '../../utils/logger.js';
import {
  chiMucCua, lenhCuaNgay, thuocNhom, timLenh, type BoLoc, type KhoTuDien, type Lenh, type MucChiMuc, type NhomLenh,
} from './tuDienLenhThuan.js';

export const THU_MUC_TDL = path.join(process.cwd(), 'content', 'tu-dien-lenh');

export function napTuDienLenh(thuMuc = THU_MUC_TDL): KhoTuDien {
  try {
    const nhomTep = JSON.parse(fs.readFileSync(path.join(thuMuc, '_nhom.json'), 'utf8')) as { phienBan?: string; nhom: NhomLenh[] };
    const nhom = [...(nhomTep.nhom ?? [])].sort((a, b) => a.thuTu - b.thuTu);
    const lenh: Lenh[] = [];
    for (const g of nhom) {
      const tep = path.join(thuMuc, `${g.id}.json`);
      if (!fs.existsSync(tep)) continue;
      const d = JSON.parse(fs.readFileSync(tep, 'utf8')) as { lenh?: Lenh[] };
      for (const l of d.lenh ?? []) lenh.push({ ...l, nhom: g.id });
    }
    let baiHoc: KhoTuDien['baiHoc'] = {};
    const lk = path.join(thuMuc, '_lien-ket.json');
    if (fs.existsSync(lk)) baiHoc = (JSON.parse(fs.readFileSync(lk, 'utf8')) as { baiHoc?: KhoTuDien['baiHoc'] }).baiHoc ?? {};
    let theoBai: KhoTuDien['theoBai'] = {};
    const bh = path.join(thuMuc, '_bai-hoc.json');
    if (fs.existsSync(bh)) theoBai = (JSON.parse(fs.readFileSync(bh, 'utf8')) as { khoa?: KhoTuDien['theoBai'] }).khoa ?? {};
    return { phienBan: nhomTep.phienBan ?? '', nhom, lenh, baiHoc, theoBai };
  } catch (e) {
    logger.error('[tu-dien-lenh] không đọc được dữ liệu', { error: e instanceof Error ? e.message : String(e) });
    return { phienBan: '', nhom: [], lenh: [], baiHoc: {} };
  }
}

interface ChiMucTDL {
  kho: KhoTuDien;
  theoSlug: Map<string, Lenh>;
  ds: MucChiMuc[];
  nhomCoSo: Array<NhomLenh & { so: number }>;
}
let cm: ChiMucTDL | null = null;

function dung(kho: KhoTuDien): ChiMucTDL {
  const theoSlug = new Map<string, Lenh>();
  for (const l of kho.lenh) if (!theoSlug.has(l.slug)) theoSlug.set(l.slug, l);
  const ds = [...theoSlug.values()].map(chiMucCua);
  // Đếm cả lệnh khai nhóm này là nhóm PHỤ — tổng các nhóm vì thế lớn hơn số lệnh (một lệnh hiện ở nhiều nhóm).
  const nhomCoSo = kho.nhom.map((g) => ({ ...g, so: ds.filter((m) => thuocNhom(m, g.id)).length })).filter((g) => g.so > 0);
  return { kho, theoSlug, ds, nhomCoSo };
}
function lay(): ChiMucTDL { return (cm ??= dung(napTuDienLenh())); }
/** Test: thay kho. */
export function _datKhoTuDienLenh(k: KhoTuDien | null) { cm = k ? dung(k) : null; }

/** Trang mở đầu: số liệu + nhóm + lệnh của ngày (smoke-test deploy gọi tuyến này). */
export function tongQuanTuDien() {
  const c = lay();
  return { phienBan: c.kho.phienBan, tong: c.ds.length, nhom: c.nhomCoSo, lenhCuaNgay: lenhCuaNgay(c.ds) };
}

/** Cả chỉ mục gọn (~150 KB trước nén) — trang từ điển tải một lần rồi tìm ngay ở trình duyệt. */
export function chiMucTuDien() {
  const c = lay();
  return { phienBan: c.kho.phienBan, nhom: c.nhomCoSo, lenh: c.ds, lenhCuaNgay: lenhCuaNgay(c.ds)?.slug ?? null };
}

const chuoi = (v: unknown) => (typeof v === 'string' ? v : '');

export function timTuDien(q: unknown, loc: { nhom?: unknown; hdh?: unknown; muc?: unknown }) {
  const c = lay();
  const bl: BoLoc = { nhom: chuoi(loc.nhom) || undefined, hdh: chuoi(loc.hdh) || undefined, muc: chuoi(loc.muc) || undefined };
  return { q: chuoi(q).slice(0, 120), ketQua: timLenh(c.ds, chuoi(q), bl, 60) };
}

export function nhomTuDien(id: string) {
  const c = lay();
  const g = c.nhomCoSo.find((x) => x.id === id);
  if (!g) throw new NotFoundError('Không có nhóm lệnh này');
  return { nhom: g, lenh: c.ds.filter((m) => thuocNhom(m, id)) };
}

export function chiTietLenh(slug: string) {
  const c = lay();
  const l = c.theoSlug.get(String(slug ?? '').toLowerCase());
  if (!l) throw new NotFoundError('Không có lệnh này trong từ điển');
  const nhom = c.nhomCoSo.find((g) => g.id === l.nhom) ?? null;
  const lienQuan = l.lienQuan.map((s) => c.theoSlug.get(s)).filter((x): x is Lenh => !!x && x.slug !== l.slug).map(chiMucCua);
  // Cùng nhóm, kề nhau theo thứ tự soạn — "lệnh trước / lệnh sau".
  const cungNhom = c.ds.filter((m) => m.nhom === l.nhom);
  const i = cungNhom.findIndex((m) => m.slug === l.slug);
  // Nhóm phụ ("Cũng có trong …") + danh mục con (tên hiển thị lấy từ hub chứa lệnh).
  const nhomPhu = (l.nhomPhu ?? []).map((id) => c.nhomCoSo.find((g) => g.id === id)).filter((g): g is NonNullable<typeof g> => !!g);
  const hub = [nhom, ...nhomPhu].find((g) => g?.danhMuc?.some((x) => x.id === l.danhMuc));
  const danhMuc = hub && l.danhMuc ? { nhom: hub.id, ...hub.danhMuc!.find((x) => x.id === l.danhMuc)! } : null;
  return {
    lenh: l,
    nhom,
    nhomPhu,
    danhMuc,
    lienQuan,
    baiHoc: c.kho.baiHoc[l.slug] ?? [],
    truoc: i > 0 ? cungNhom[i - 1] : null,
    sau: i >= 0 && i < cungNhom.length - 1 ? cungNhom[i + 1] : null,
  };
}

/**
 * Các lệnh một bài học gõ tới. `khoaCoLenh` = khoá này có dạy lệnh hay không — khoá không dính tới lệnh (ngoại ngữ, vẽ…)
 * thì trang học không vẽ ô tra. Bài/khoá lạ ⇒ rỗng chứ không 404: trang học vẫn chạy bình thường.
 */
export function lenhCuaBai(khoa: string, bai: string) {
  const c = lay();
  const tb = c.kho.theoBai ?? {};
  const k = Object.hasOwn(tb, khoa) ? tb[khoa] : undefined;
  const ds = k && Object.hasOwn(k, bai) ? k[bai] : [];
  return {
    khoaCoLenh: !!k,
    lenh: ds.map((s) => c.theoSlug.get(s)).filter((x): x is Lenh => !!x).map(chiMucCua),
  };
}

/** Mọi slug (sitemap của frontend). */
export function dsSlugTuDien() {
  const c = lay();
  return { lenh: c.ds.map((m) => m.slug), nhom: c.nhomCoSo.map((g) => g.id) };
}
