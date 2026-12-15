/**
 * K4b — TỰ DÀN LẠI khi đổi khung + NÉ CHỒNG chữ (thuần, có test `danKhung.test.ts`).
 *
 * Mẫu motion / caption / chữ động lưu toạ độ CHUẨN HOÁ 0..1 của khung lúc chèn. Đổi 16:9 → 9:16 mà giữ nguyên số thì
 * mọi thứ bị kéo giãn (tiêu điểm tròn thành elip đứng, bảng tên rộng gấp ba, chữ tràn ra cột nút TikTok). Mỗi lớp
 * như thế mang neo `danLai` (`danLai.ts`) ⇒ ở đây DỰNG LẠI mẫu bằng chính hàm sinh (`taoMauThuVien`) với tỉ lệ mới;
 * caption / chữ động thì tính lại cỡ + vị trí dọc như lúc chèn. Điểm chỉ của callout đổi qua toạ độ VIDEO NGUỒN nên
 * khung cắt / nền mờ khác vẫn chỉ đúng chỗ.
 *
 * Sau đó `neChong` xếp các khối chữ không đè nhau trong vùng an toàn (`vungNenTang.ts`), theo thứ tự ưu tiên:
 * lớp người dùng tự đặt + caption + callout đứng yên; chữ động, rồi lower third / tiến độ / hashtag / đăng ký, rồi
 * tiêu đề / outro dời lên hoặc xuống chỗ trống gần nhất.
 *
 * Dùng ở: lệnh `datKhung` + `danLaiKhung` + `themMotion` (lenh.ts), mỗi bản của "xuất nhiều tỉ lệ" (HopXuat), Soát.
 */
import { chuanHoaLop, type DuAn, type KhungXuat, type Lop } from './duAn';
import { rongChuUoc, taoMauThuVien, timMauThuVien, type ThamSoThuVien } from './thuVienMotion';
import { coMaxCaption, coMaxKinetic, coVuaDong, phongCaption, TI_LE_KINETIC, yCaption, yKinetic } from './chuDongLoi';
import { rongGiuaAnToan, vungAnToanTiLe, type Vung } from './vungNenTang';
import type { DanLai } from './danLai';
import { phongTu, tachTu } from './hoatHinh';

const so = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const tron = (x: number, k = 4) => Math.round(x * 10 ** k) / 10 ** k;

/** Tỉ lệ rộng/cao của khung xuất (khung "Tỉ lệ gốc" cần tỉ lệ nguồn — không có ⇒ null). */
export function tiLeCuaKhung(khung: KhungXuat, rGoc?: number): number | null {
  if (khung === '16:9') return 16 / 9;
  if (khung === '9:16') return 9 / 16;
  if (khung === '1:1') return 1;
  return so(rGoc) && rGoc > 0.2 && rGoc < 5 ? rGoc : null;
}

/** Tỉ lệ video nguồn mà các neo đã ghi (lớp chèn sau cùng thắng). */
export function rGocCuaDuAn(d: DuAn): number | undefined {
  for (let i = d.lop.length - 1; i >= 0; i -= 1) { const r = d.lop[i].danLai?.rGoc; if (so(r)) return r; }
  return undefined;
}

type XuatVua = Pick<DuAn['xuat'], 'khung' | 'cachVua' | 'reX' | 'reY'>;

/**
 * Điểm (0..1) trên KHUNG tỉ lệ R ⇄ trên VIDEO NGUỒN tỉ lệ rGoc, theo cách vừa khung: "cắt" (cover, giữ vùng reX/reY)
 * hoặc "nền mờ" (contain, video nằm giữa). Cùng phép với `vungCat` của main (offset = (thừa) × re).
 */
export function khungSangNguon(p: [number, number], x: XuatVua, R: number, rGoc: number): [number, number] {
  if (Math.abs(R - rGoc) < 0.01) return [p[0], p[1]];
  if (x.cachVua === 'nen-mo') {
    if (rGoc > R) { const h = R / rGoc; return [p[0], 0.5 + (p[1] - 0.5) / h]; }
    const w = rGoc / R; return [0.5 + (p[0] - 0.5) / w, p[1]];
  }
  if (rGoc > R) { const w = R / rGoc; return [(1 - w) * x.reX + p[0] * w, p[1]]; }
  const h = rGoc / R; return [p[0], (1 - h) * x.reY + p[1] * h];
}
export function nguonSangKhung(q: [number, number], x: XuatVua, R: number, rGoc: number): [number, number] {
  if (Math.abs(R - rGoc) < 0.01) return [q[0], q[1]];
  if (x.cachVua === 'nen-mo') {
    if (rGoc > R) { const h = R / rGoc; return [q[0], 0.5 + (q[1] - 0.5) * h]; }
    const w = rGoc / R; return [0.5 + (q[0] - 0.5) * w, q[1]];
  }
  if (rGoc > R) { const w = R / rGoc; return [(q[0] - (1 - w) * x.reX) / w, q[1]]; }
  const h = rGoc / R; return [q[0], (q[1] - (1 - h) * x.reY) / h];
}

export interface Hop { x0: number; y0: number; x1: number; y1: number }

/** Lớp nền phủ cả khung (tối nền tiêu điểm, nền outro…) — không tính là "chữ chồng chữ". */
export const laLopNen = (l: Lop): boolean =>
  l.ten.startsWith('Nền') || (l.loai === 'hinh' && l.rong >= 0.95 && l.cao >= 0.95) || (l.loai === 'hinh' && !!l.matNa?.dao);

/**
 * Hộp ƯỚC (phân số khung) của một lớp ở tỉ lệ R — cùng thước đo chữ với mẫu (`rongChuUoc`). Renderer có thước thật
 * (`kichThuocLop`) cho Soát; ở đây phải thuần để chạy trong lệnh. Null = không chiếm chỗ (ảnh, lớp ẩn, rỗng).
 */
export function hopUoc(l: Lop, R: number): Hop | null {
  if (l.an) return null;
  const k = Math.min(R, 1) / 1080;
  const fx = (px: number) => (px * k) / R;
  const fy = (px: number) => px * k;
  let w: number;
  let h: number;
  if (l.loai === 'chu') {
    if (!l.noiDung.trim()) return null;
    const dong = l.noiDung.split('\n');
    const tu = tachTu(l.noiDung).map((x, k) => ({ ...x, k }));
    const rongDong = dong.map((d, di) => tu.filter((x) => x.dong === di)
      .reduce((s, x) => s + rongChuUoc(x.tu, l.co) * (l.chuDong ? phongTu(l.chuDong, x.k) : 1), 0) + rongChuUoc(' ', l.co) * Math.max(0, d.split(/\s+/).filter(Boolean).length - 1));
    const pad = l.nen.bat ? l.co * 0.6 : l.vien.bat ? l.vien.day * 2 : 0;
    w = fx(Math.max(...rongDong) + pad);
    h = fy(dong.length * l.co * 1.25 + (l.nen.bat ? l.co * 0.3 : 0));
    const x0 = l.neo === 'trai' ? l.x : l.neo === 'phai' ? l.x - w : l.x - w / 2;
    return { x0, x1: x0 + w, y0: l.y - h / 2, y1: l.y + h / 2 };
  }
  if (l.loai === 'hinh' && l.diem?.length) {
    const xs = l.diem.map((p) => l.x + p[0] * l.rong);
    const ys = l.diem.map((p) => l.y + p[1] * l.cao);
    return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
  }
  if (l.loai === 'hinh') { w = l.rong; h = l.cao; }
  else if (l.loai === 'nhan') { w = fx(l.co * 1.2); h = fy(l.co * 1.2); }
  else { w = l.rong; h = (l.rong * R) / Math.max(0.05, l.tiLe); }
  return { x0: l.x - w / 2, x1: l.x + w / 2, y0: l.y - h / 2, y1: l.y + h / 2 };
}

export const giaoHop = (p: Hop, q: Hop, le = 0): boolean => p.x0 < q.x1 + le && q.x0 < p.x1 + le && p.y0 < q.y1 + le && q.y0 < p.y1 + le;
const giaoGio = (a: { batDau: number; ketThuc: number }, b: { batDau: number; ketThuc: number }) => a.batDau < b.ketThuc - 0.02 && b.batDau < a.ketThuc - 0.02;

/** Cỡ chữ lớn nhất ≤ co để chuỗi (nhiều dòng) căn giữa vừa vùng an toàn tỉ lệ R. */
function coVuaChu(s: string, co: number, R: number): number {
  const rongPx = rongGiuaAnToan(R) * (R >= 1 ? 1080 * R : 1080) * 0.92;
  const w1 = Math.max(...s.split('\n').map((d) => rongChuUoc(d || 'M', 1)));
  return Math.max(16, Math.min(co, Math.floor(rongPx / Math.max(1e-6, w1))));
}

/** Dựng lại các lớp của một nhóm mẫu thư viện ở tỉ lệ R. */
function dungLaiMau(ds: Lop[], dl: DanLai, x: XuatVua, R: number, rGoc: number | undefined): Lop[] {
  const ts = { ...(dl.ts ?? {}) } as ThamSoThuVien & DanLai['ts'];
  // Điểm chỉ: đi qua toạ độ nguồn (đổi khung / cắt khác vẫn đúng chỗ); thiếu tỉ lệ nguồn ⇒ giữ toạ độ khung.
  const diemThat = ts?.diemNguon && so(rGoc) ? nguonSangKhung(ts.diemNguon, x, R, rGoc) : ts?.diem;
  // Điểm rơi ra ngoài vùng cắt mới ⇒ kẹp vào mép (callout vẫn hiện, chỉ về phía điểm thật).
  const diemMoi: [number, number] | undefined = diemThat ? [Math.min(0.97, Math.max(0.03, diemThat[0])), Math.min(0.97, Math.max(0.03, diemThat[1]))] : undefined;
  const tho = taoMauThuVien(dl.ma, { ...ts, ...(diemMoi ? { diem: diemMoi } : {}) } as ThamSoThuVien, R);
  return ds.map((l) => {
    const n = tho[l.danLai!.i] as Record<string, unknown> | undefined;
    if (!n) return { ...l, danLai: { ...l.danLai!, r: R } };
    const ndMau = typeof n.noiDung === 'string' ? n.noiDung : undefined;
    const suaChu = l.loai === 'chu' && l.danLai!.nd !== undefined && l.noiDung !== l.danLai!.nd;
    const moi = chuanHoaLop({
      ...n, id: l.id, ten: l.ten, batDau: l.batDau, ketThuc: l.ketThuc, an: l.an,
      ...(l.khoi ? { khoi: l.khoi } : {}), ...(l.vai ? { vai: l.vai } : {}),
      danLai: { ...l.danLai!, r: R, ...(ndMau !== undefined ? { nd: ndMau } : {}), ts: { ...(l.danLai!.ts ?? {}), ...(diemMoi ? { diem: [tron(diemMoi[0]), tron(diemMoi[1])] } : {}) } },
    }, 0);
    if (!moi) return l;
    if (suaChu && moi.loai === 'chu' && l.loai === 'chu') return { ...moi, noiDung: l.noiDung, co: coVuaChu(l.noiDung, moi.co, R) };
    return moi;
  });
}

/** Caption / chữ động: cỡ + vị trí dọc như lúc chèn, ở tỉ lệ R (giữ chữ, nhịp, màu, từ nhấn). */
function dungLaiChu(l: Lop, R: number): Lop {
  const dl = l.danLai!;
  if (l.loai !== 'chu') return { ...l, danLai: { ...dl, r: R } };
  const tu = l.noiDung.split(/\s+/).filter(Boolean);
  const nhan = new Set(l.chuDong?.nhan ?? []);
  const cap = dl.loai === 'caption';
  const ph = l.chuDong?.phongNhan ?? (cap ? phongCaption(dl.ma) : 1.35);
  const co = cap
    ? coVuaDong(R, tu, nhan, ph, so(dl.ts?.co) ? dl.ts!.co! : coMaxCaption(dl.ma, R))
    : coVuaDong(R, tu, nhan, ph, coMaxKinetic(R), TI_LE_KINETIC);
  const y = cap ? (so(dl.ts?.y) ? dl.ts!.y! : yCaption(R)) : yKinetic(R);
  return { ...l, co, y, x: 0.5, danLai: { ...dl, r: R } };
}

export interface KetQuaDanLai { duAn: DuAn; soNhom: number; doi: DoiNhom[]; conChong: string[] }

/**
 * Dàn lại mọi lớp có neo theo khung HIỆN TẠI của `d` (bỏ qua nhóm đã ở đúng tỉ lệ, trừ khi `dungLai`), rồi né chồng.
 * Không có neo nào ⇒ trả nguyên dự án.
 */
export function danLaiTheoKhung(d: DuAn, o: { neChong?: boolean; dungLai?: boolean } = {}): KetQuaDanLai {
  const rGoc = rGocCuaDuAn(d);
  const R = tiLeCuaKhung(d.xuat.khung, rGoc);
  if (!R || !d.lop.some((l) => l.danLai)) return { duAn: d, soNhom: 0, doi: [], conChong: [] };
  const theoNhom = new Map<string, Lop[]>();
  for (const l of d.lop) if (l.danLai) theoNhom.set(l.danLai.nhom, [...(theoNhom.get(l.danLai.nhom) ?? []), l]);
  const thay = new Map<string, Lop>();
  let soNhom = 0;
  for (const ds of theoNhom.values()) {
    const dl = ds[0].danLai!;
    if (!o.dungLai && ds.every((l) => Math.abs(l.danLai!.r - R) < 1e-3)) continue;
    soNhom += 1;
    const moi = dl.loai === 'mau' ? dungLaiMau(ds, dl, d.xuat, R, dl.rGoc ?? rGoc) : ds.map((l) => dungLaiChu(l, R));
    moi.forEach((l) => thay.set(l.id, l));
  }
  const d2 = thay.size ? { ...d, lop: d.lop.map((l) => thay.get(l.id) ?? l) } : d;
  if (o.neChong === false) return { duAn: d2, soNhom, doi: [], conChong: [] };
  const n = neChong(d2, R);
  return { duAn: n.duAn, soNhom, doi: n.doi, conChong: n.conChong };
}

// ── Né chồng ────────────────────────────────────────────────────────────────────

/** Ưu tiên giữ chỗ (nhỏ = đứng yên): lớp tự đặt / caption / callout 0–1 (không dời), rồi 2.. dời được. */
export function uuTienLop(l: Lop): number {
  const dl = l.danLai;
  if (!dl) return 0;
  if (dl.loai === 'caption') return 1;
  if (dl.loai === 'kinetic') return 2;
  const nhom = timMauThuVien(dl.ma)?.nhom;
  if (nhom === 'callout') return 1;
  if (nhom === 'tieu-de' || nhom === 'outro') return 4;
  return 3;
}
export const TEN_UU_TIEN = ['lớp tự đặt', 'caption / callout', 'chữ động', 'lower third · tiến độ · hashtag · đăng ký', 'tiêu đề · outro'] as const;

export interface DoiNhom { nhom: string; ten: string; dy: number }

interface KhoiNe { khoa: string; uu: number; dau: number; thuTu: number; lop: Lop[] }

/**
 * Xếp khối chữ không đè nhau (cùng lúc trên màn hình) ở tỉ lệ R. Khối ưu tiên thấp hơn dời DỌC tới chỗ trống gần
 * nhất trong vùng an toàn; không còn chỗ ⇒ giữ nguyên và báo trong `conChong` (Soát sẽ bắt).
 */
export function neChong(d: DuAn, R: number): { duAn: DuAn; doi: DoiNhom[]; conChong: string[] } {
  const v: Vung = vungAnToanTiLe(R);
  const le = 0.008;
  const khoi = new Map<string, KhoiNe>();
  d.lop.forEach((l, i) => {
    if (l.an || laLopNen(l) || !hopUoc(l, R)) return;
    const k = l.danLai?.nhom ?? `lop:${l.id}`;
    const cu = khoi.get(k);
    if (cu) { cu.lop.push(l); cu.dau = Math.min(cu.dau, l.batDau); }
    else khoi.set(k, { khoa: k, uu: uuTienLop(l), dau: l.batDau, thuTu: i, lop: [l] });
  });
  const ds = [...khoi.values()].sort((p, q) => p.uu - q.uu || p.dau - q.dau || p.thuTu - q.thuTu);
  const daDat: Array<{ hop: Hop; batDau: number; ketThuc: number }> = [];
  const dyLop = new Map<string, number>();
  const doi: DoiNhom[] = [];
  const conChong: string[] = [];
  for (const k of ds) {
    const hop = k.lop.map((l) => ({ l, h: hopUoc(l, R)! }));
    const chong = (dy: number) => hop.some(({ l, h }) => daDat.some((p) => giaoGio(l, p) && giaoHop({ ...h, y0: h.y0 + dy, y1: h.y1 + dy }, p.hop, le)));
    let dy = 0;
    if (k.uu >= 2 && chong(0)) {
      const g = hop.reduce((a, { h }) => ({ x0: Math.min(a.x0, h.x0), x1: Math.max(a.x1, h.x1), y0: Math.min(a.y0, h.y0), y1: Math.max(a.y1, h.y1) }), { x0: 1, x1: 0, y0: 1, y1: 0 });
      const tran0 = Math.min(v.y0, g.y0);
      const tran1 = Math.max(v.y1, g.y1);
      const ung = daDat.filter((p) => hop.some(({ l }) => giaoGio(l, p)) && p.hop.x0 < g.x1 && g.x0 < p.hop.x1)
        .flatMap((p) => [p.hop.y0 - le * 1.5 - g.y1, p.hop.y1 + le * 1.5 - g.y0])
        .filter((x) => g.y0 + x >= tran0 - 1e-6 && g.y1 + x <= tran1 + 1e-6 && !chong(x))
        .sort((p, q) => Math.abs(p) - Math.abs(q));
      if (ung.length) dy = ung[0];
      else conChong.push(k.lop[0].ten);
    }
    if (dy) {
      for (const l of k.lop) dyLop.set(l.id, dy);
      doi.push({ nhom: k.khoa, ten: k.lop[0].ten, dy: tron(dy) });
    }
    for (const { l, h } of hop) daDat.push({ hop: { ...h, y0: h.y0 + dy, y1: h.y1 + dy }, batDau: l.batDau, ketThuc: l.ketThuc });
  }
  if (!dyLop.size) return { duAn: d, doi, conChong };
  // Dời cả lớp nền thuộc cùng nhóm (thẻ, gạch…) — trừ nền phủ cả khung.
  const dyNhom = new Map<string, number>();
  for (const l of d.lop) if (l.danLai && dyLop.has(l.id)) dyNhom.set(l.danLai.nhom, dyLop.get(l.id)!);
  const lop = d.lop.map((l) => {
    const dy = dyLop.get(l.id) ?? (l.danLai && !laLopNen(l) ? dyNhom.get(l.danLai.nhom) : undefined);
    if (!dy) return l;
    return { ...l, y: tron(l.y + dy), ...(l.khoa ? { khoa: l.khoa.map((x) => (so(x.y) ? { ...x, y: tron(x.y + dy) } : x)) } : {}) } as Lop;
  });
  return { duAn: { ...d, lop }, doi, conChong };
}

/** Các cặp lớp chữ ĐÈ nhau cùng lúc (theo hộp ước) — cho Soát + test. Bỏ cặp cùng nhóm mẫu (cố ý xếp sát nhau). */
export function capChong(d: DuAn, R: number): Array<{ a: Lop; b: Lop; t: number; den: number }> {
  const ds = d.lop.filter((l) => !l.an && !laLopNen(l) && (l.loai === 'chu' || l.loai === 'nhan')).map((l) => ({ l, h: hopUoc(l, R) })).filter((x): x is { l: Lop; h: Hop } => !!x.h);
  const ra: Array<{ a: Lop; b: Lop; t: number; den: number }> = [];
  for (let i = 0; i < ds.length; i += 1) for (let j = i + 1; j < ds.length; j += 1) {
    const p = ds[i];
    const q = ds[j];
    if (p.l.danLai && q.l.danLai && p.l.danLai.nhom === q.l.danLai.nhom) continue;
    if (!giaoGio(p.l, q.l) || !giaoHop(p.h, q.h)) continue;
    ra.push({ a: p.l, b: q.l, t: Math.max(p.l.batDau, q.l.batDau), den: Math.min(p.l.ketThuc, q.l.ketThuc) });
  }
  return ra;
}
