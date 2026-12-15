/**
 * "Neo dàn lại" (K4) — mỗi lớp sinh ra từ mẫu motion / caption Hormozi-MrBeast / chữ động từ lời nhớ NÓ LÀ GÌ để khi
 * khung xuất đổi (16:9 ⇄ 9:16 ⇄ 1:1, hoặc xuất nhiều tỉ lệ một lần) app DỰNG LẠI theo vùng an toàn mới thay vì kéo giãn
 * toạ độ chuẩn hoá. Chỉ kiểu + chuẩn hoá ở đây (không import `duAn.ts` — tránh vòng); logic ở `danKhung.ts`.
 */

export type LoaiDanLai = 'mau' | 'caption' | 'kinetic';

/** Tham số đủ để dựng lại một mẫu thư viện (bản thu gọn của `ThamSoThuVien`). */
export interface ThamSoDanLai {
  batDau?: number;
  ketThuc?: number;
  chu?: string[];
  mau1?: string;
  mau2?: string;
  tu?: number;
  den?: number;
  /** Điểm chỉ theo KHUNG lúc chèn (0..1). */
  diem?: [number, number];
  /** Cùng điểm đó theo VIDEO NGUỒN (0..1) — để khung khác vẫn chỉ đúng chỗ (cắt / nền mờ khác nhau). */
  diemNguon?: [number, number];
  /** Ghi đè của caption: vị trí dọc, cỡ chữ tối đa. */
  y?: number;
  co?: number;
  brand?: { ten?: string; font?: { tieuDe?: string; noiDung?: string }; mau?: Record<string, string> };
}

export interface DanLai {
  /** Mọi lớp cùng một mẫu / một lượt caption chung một nhóm. */
  nhom: string;
  loai: LoaiDanLai;
  /** Mã mẫu (`lt-kinh-mo`…) hoặc kiểu caption (`hormozi`) / chữ động (`nhay`). */
  ma: string;
  /** Thứ tự lớp trong đầu ra của mẫu. */
  i: number;
  /** Tỉ lệ khung (rộng/cao) lúc dàn lần cuối. */
  r: number;
  /** Tỉ lệ video nguồn (cho khung "Tỉ lệ gốc" + đổi điểm chỉ). */
  rGoc?: number;
  /** Nội dung chữ do mẫu sinh ra lần cuối — khác nội dung hiện tại ⇒ người dùng đã sửa chữ, giữ chữ của họ. */
  nd?: string;
  ts?: ThamSoDanLai;
}

const so = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const laMau = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
const chuNgan = (v: unknown, n: number): string | undefined => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').slice(0, n) : undefined);
const diem = (v: unknown): [number, number] | undefined =>
  Array.isArray(v) && so(v[0]) && so(v[1]) ? [Math.min(1.5, Math.max(-0.5, v[0])), Math.min(1.5, Math.max(-0.5, v[1]))] : undefined;

function chuanHoaTs(v: unknown): ThamSoDanLai | undefined {
  if (!v || typeof v !== 'object') return undefined;
  const o = v as Record<string, unknown>;
  const ts: ThamSoDanLai = {};
  for (const k of ['batDau', 'ketThuc', 'tu', 'den', 'y', 'co'] as const) if (so(o[k])) ts[k] = Math.min(1e6, Math.max(-1e6, o[k] as number));
  if (Array.isArray(o.chu)) ts.chu = o.chu.slice(0, 6).map((x) => chuNgan(x, 120) ?? '');
  if (laMau(o.mau1)) ts.mau1 = o.mau1;
  if (laMau(o.mau2)) ts.mau2 = o.mau2;
  const d1 = diem(o.diem);
  if (d1) ts.diem = d1;
  const d2 = diem(o.diemNguon);
  if (d2) ts.diemNguon = d2;
  if (o.brand && typeof o.brand === 'object') {
    const b = o.brand as Record<string, unknown>;
    const f = (b.font && typeof b.font === 'object' ? b.font : {}) as Record<string, unknown>;
    const m = (b.mau && typeof b.mau === 'object' ? b.mau : {}) as Record<string, unknown>;
    ts.brand = {
      ...(chuNgan(b.ten, 60) ? { ten: chuNgan(b.ten, 60) } : {}),
      font: { ...(chuNgan(f.tieuDe, 40) ? { tieuDe: chuNgan(f.tieuDe, 40) } : {}), ...(chuNgan(f.noiDung, 40) ? { noiDung: chuNgan(f.noiDung, 40) } : {}) },
      mau: Object.fromEntries(Object.entries(m).filter(([k, x]) => /^[a-z]{1,12}$/.test(k) && laMau(x)).slice(0, 8)) as Record<string, string>,
    };
  }
  return ts;
}

export function chuanHoaDanLai(v: unknown): DanLai | undefined {
  if (!v || typeof v !== 'object') return undefined;
  const o = v as Record<string, unknown>;
  if (typeof o.nhom !== 'string' || !/^[A-Za-z0-9_.:@-]{1,40}$/.test(o.nhom)) return undefined;
  if (o.loai !== 'mau' && o.loai !== 'caption' && o.loai !== 'kinetic') return undefined;
  if (typeof o.ma !== 'string' || !/^[a-z0-9-]{1,30}$/.test(o.ma)) return undefined;
  const r = so(o.r) && o.r > 0.2 && o.r < 5 ? o.r : undefined;
  if (!r) return undefined;
  const dl: DanLai = { nhom: o.nhom, loai: o.loai, ma: o.ma, i: so(o.i) ? Math.max(0, Math.min(500, Math.round(o.i))) : 0, r };
  if (so(o.rGoc) && o.rGoc > 0.2 && o.rGoc < 5) dl.rGoc = o.rGoc;
  const nd = chuNgan(o.nd, 2000);
  if (nd !== undefined) dl.nd = nd;
  const ts = chuanHoaTs(o.ts);
  if (ts) dl.ts = ts;
  return dl;
}
