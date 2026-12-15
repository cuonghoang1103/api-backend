/**
 * KHỐI (compound clip, kiểu Final Cut Pro) — J2. Hàm THUẦN, có test (`khoi.test.ts`).
 *
 * Mô hình "nhãn phẳng": nội dung khối KHÔNG bị chép ra chỗ khác — mỗi mục (clip rãnh chính, video phủ, lớp, âm thanh phụ)
 * chỉ mang nhãn `khoi` = mã khối, và `DuAn.khoi` giữ tên + khối cha (lồng nhau). Vì vậy bản dựng LUÔN là danh sách phẳng:
 * xem trước và bản xuất đọc đúng các mục như trước ⇒ khớp nhau từng khung mà không cần bước "trải khối" nào; tách khối chỉ
 * là gỡ nhãn nên mọi mục giữ nguyên thời điểm.
 *
 * Trên timeline khối hiện thành MỘT khối (rãnh "Khối", `RanhKhoi.tsx`) phủ từ mục sớm nhất tới mục muộn nhất của nó; các lớp /
 * video phủ / âm thanh thành viên được gom lại (ẩn khỏi rãnh riêng). Thao tác như một clip:
 *   • dời (`diKhoi`)  — khối có clip rãnh chính ⇒ cả cụm clip (phải liền nhau) đổi chỗ trong chuỗi, thành viên phủ đi theo;
 *                       khối chỉ có lớp phủ ⇒ mọi thành viên dời cùng một khoảng.
 *   • cắt (`catKhoi`) — tách mọi thành viên cắt ngang đầu phát; nửa sau thành khối mới (lồng nhau được nhân bản theo).
 *   • xoá (`xoaKhoi`) — bỏ mọi thành viên; clip rãnh chính bỏ theo kiểu ripple như "Xoá clip".
 *   • mở  — timeline chỉ hiện thành viên của khối (+ breadcrumb để quay về); sửa bên trong bằng các lệnh thường.
 * Mỗi thao tác là MỘT lệnh ⇒ một bước ⌘Z.
 */
import type { AmPhu, DuAn, Lop, VideoPhu } from './duAn';
import { batDauClip, tachChuoiTai, tongDaiChuoi, xoaKhoang } from './chuoi';
import { daiDung } from './toc';
import { donKhoi, type Khoi } from './vai';

type Muc = { khoi?: string };
export type LoaiThanh = 'clip' | 'lop' | 'videoPhu' | 'amPhu';

/** Khối `id` và mọi khối con cháu. */
export function hoKhoi(d: Pick<DuAn, 'khoi'>, id: string): Set<string> {
  const ra = new Set([id]);
  for (let doi = true; doi;) {
    doi = false;
    for (const k of d.khoi ?? []) if (k.cha && ra.has(k.cha) && !ra.has(k.id)) { ra.add(k.id); doi = true; }
  }
  return ra;
}

/** Chuỗi tổ tiên của một nhãn khối (gồm chính nó), từ trong ra ngoài. */
export function toTien(d: Pick<DuAn, 'khoi'>, id: string | undefined): string[] {
  const ra: string[] = [];
  let c = id;
  while (c && !ra.includes(c)) { ra.push(c); c = d.khoi?.find((k) => k.id === c)?.cha; }
  return ra;
}

export const trongKhoi = (d: Pick<DuAn, 'khoi'>, x: Muc, id: string): boolean => toTien(d, x.khoi).includes(id);

const daiVp = (v: VideoPhu) => v.b - v.a;

/** Khoảng thời gian dựng [a, b] của khối (mọi thành viên, kể cả qua khối con) + nó có clip rãnh chính không. */
export function khungKhoi(d: DuAn, id: string): { a: number; b: number; coClip: boolean; so: number } | null {
  let a = Infinity;
  let b = -Infinity;
  let so = 0;
  let coClip = false;
  const dau = batDauClip(d.chuoi);
  d.chuoi.forEach((c, i) => { if (trongKhoi(d, c, id)) { a = Math.min(a, dau[i]); b = Math.max(b, dau[i] + daiDung(c)); so += 1; coClip = true; } });
  for (const l of d.lop) if (trongKhoi(d, l, id)) { a = Math.min(a, l.batDau); b = Math.max(b, l.ketThuc); so += 1; }
  for (const v of d.videoPhu) if (trongKhoi(d, v, id)) { a = Math.min(a, v.batDau); b = Math.max(b, v.batDau + daiVp(v)); so += 1; }
  for (const m of d.amPhu) if (trongKhoi(d, m, id)) { a = Math.min(a, m.batDau); b = Math.max(b, m.ketThuc); so += 1; }
  return so ? { a, b, coClip, so } : null;
}

/** Các khối con TRỰC TIẾP của `cha` (undefined = cấp gốc). */
export const khoiCon = (d: Pick<DuAn, 'khoi'>, cha?: string): Khoi[] => (d.khoi ?? []).filter((k) => (k.cha ?? undefined) === cha);

export function taoIdKhoi(d: Pick<DuAn, 'khoi'>, them = 0): string {
  const co = new Set((d.khoi ?? []).map((k) => k.id));
  let n = (d.khoi?.length ?? 0) + 1 + them;
  while (co.has(`k${n}`)) n += 1;
  return `k${n}`;
}

const loi = (d: DuAn, s: string) => ({ duAn: d, loi: s });
type KQ = { duAn: DuAn; idMoi?: string; loi?: string; dt?: number };

/** Mục theo mã (bất kỳ loại). */
function timMuc(d: DuAn, id: string): { loai: LoaiThanh; x: Muc } | null {
  const c = d.chuoi.find((y) => y.id === id); if (c) return { loai: 'clip', x: c };
  const l = d.lop.find((y) => y.id === id); if (l) return { loai: 'lop', x: l };
  const v = d.videoPhu.find((y) => y.id === id); if (v) return { loai: 'videoPhu', x: v };
  const m = d.amPhu.find((y) => y.id === id); if (m) return { loai: 'amPhu', x: m };
  return null;
}

// ── Tách một mục tại giây dựng T ───────────────────────────────────────────────

function idMoi(co: Set<string>, tien: string): string {
  let n = co.size + 1;
  while (co.has(`${tien}${n}`)) n += 1;
  co.add(`${tien}${n}`);
  return `${tien}${n}`;
}

/** Lớp [batDau, ketThuc] cắt tại T ⇒ hai nửa (khoá hình / từ chữ động dời theo nửa sau; vào ở nửa trước, ra ở nửa sau). */
export function tachLop(l: Lop, T: number, id2: string): [Lop, Lop] {
  const r = T - l.batDau;
  const trai = { ...l, ketThuc: T } as Lop;
  const phai = { ...l, id: id2, batDau: T } as Lop;
  if (l.khoa?.length) {
    const kt = l.khoa.filter((k) => k.t <= r + 1e-6);
    const kp = l.khoa.filter((k) => k.t >= r - 1e-6).map((k) => ({ ...k, t: Math.max(0, k.t - r) }));
    if (kt.length) trai.khoa = kt; else delete trai.khoa;
    if (kp.length) phai.khoa = kp; else delete phai.khoa;
  }
  if (l.hoatHinh) {
    if (l.hoatHinh.ra !== 'khong') trai.hoatHinh = { ...l.hoatHinh, ra: 'khong' }; else trai.hoatHinh = l.hoatHinh;
    if (l.hoatHinh.vao !== 'khong') phai.hoatHinh = { ...l.hoatHinh, vao: 'khong' }; else phai.hoatHinh = l.hoatHinh;
    if (trai.hoatHinh.vao === 'khong' && trai.hoatHinh.ra === 'khong') delete trai.hoatHinh;
    if (phai.hoatHinh && phai.hoatHinh.vao === 'khong' && phai.hoatHinh.ra === 'khong') delete phai.hoatHinh;
  }
  if (l.loai === 'chu' && l.chuDong && phai.loai === 'chu') phai.chuDong = { ...l.chuDong, tu: l.chuDong.tu.map((x) => Math.max(0, x - r)) };
  return [trai, phai];
}

/**
 * Tách mọi mục (thoả `loc`) cắt ngang giây dựng T thành hai; trả dự án mới + tập mã của các NỬA SAU vừa tạo. Clip rãnh
 * chính tách bằng `tachChuoiTai` (không đổi thời lượng).
 */
export function tachTai(d: DuAn, T: number, loc: (x: Muc) => boolean): { duAn: DuAn; nuaSau: Set<string> } {
  const nuaSau = new Set<string>();
  const MEP = 0.05;
  let chuoi = d.chuoi;
  const dau = batDauClip(chuoi);
  const i = chuoi.findIndex((c, k) => dau[k] + MEP < T && T < dau[k] + daiDung(c) - MEP);
  if (i >= 0 && loc(chuoi[i])) {
    const r = tachChuoiTai(chuoi, T);
    if (r.tach) { chuoi = r.chuoi; nuaSau.add(chuoi[i + 1].id); }
  }
  const coLop = new Set(d.lop.map((l) => l.id));
  const lop = d.lop.flatMap((l) => {
    if (!loc(l) || !(l.batDau + MEP < T && T < l.ketThuc - MEP)) return [l];
    const id2 = idMoi(coLop, 'l');
    nuaSau.add(id2);
    return tachLop(l, T, id2);
  });
  const coVp = new Set(d.videoPhu.map((v) => v.id));
  const videoPhu = d.videoPhu.flatMap((v) => {
    if (!loc(v) || !(v.batDau + MEP < T && T < v.batDau + daiVp(v) - MEP)) return [v];
    const r = T - v.batDau;
    const id2 = idMoi(coVp, 'vp');
    nuaSau.add(id2);
    return [{ ...v, b: v.a + r }, { ...v, id: id2, a: v.a + r, batDau: T }];
  });
  const coAm = new Set(d.amPhu.map((m) => m.id));
  const amPhu = d.amPhu.flatMap((m): AmPhu[] => {
    if (!loc(m) || !(m.batDau + MEP < T && T < m.ketThuc - MEP)) return [m];
    const r = T - m.batDau;
    const id2 = idMoi(coAm, 'am');
    nuaSau.add(id2);
    // Âm lặp: `a` của nửa sau quay vòng theo độ dài tệp.
    const a2 = m.lapLai && m.thoiLuongTep > 0 ? (m.a + r) % m.thoiLuongTep : m.a + r;
    return [{ ...m, ketThuc: T, moRa: 0 }, { ...m, id: id2, batDau: T, a: Math.max(0, Math.min(a2, Math.max(0, m.thoiLuongTep - 0.1) || a2)), moVao: 0 }];
  });
  return { duAn: { ...d, chuoi, lop, videoPhu, amPhu }, nuaSau };
}

// ── Gộp / tách / dời / cắt / xoá ───────────────────────────────────────────────

/** Gắn nhãn `khoi` cho mục có mã thuộc `ids` (giá trị undefined = gỡ nhãn). */
function ganNhan(d: DuAn, chon: (x: Muc & { id: string }) => string | undefined | false): DuAn {
  const f = <M extends Muc & { id: string }>(x: M): M => {
    const k = chon(x);
    if (k === false) return x;
    if (k === undefined) { if (!x.khoi) return x; const { khoi: _b, ...r } = x; return r as M; }
    return x.khoi === k ? x : { ...x, khoi: k };
  };
  return { ...d, chuoi: d.chuoi.map(f), lop: d.lop.map(f), videoPhu: d.videoPhu.map(f), amPhu: d.amPhu.map(f) };
}

export interface ThamSoGop {
  /** Mã mục (clip / lớp / video phủ / âm phụ) và/hoặc mã khối đã có. */
  ids?: string[];
  /** Hoặc khoảng giây dựng: gom mọi mục nằm TRỌN trong [tu, den] (mặc định tách mục cắt ngang hai mép trước). */
  tu?: number;
  den?: number;
  cat?: boolean;
  ten?: string;
  /** Khối đang mở (gộp bên trong nó). */
  trong?: string;
  /** Thêm vào khối đã có thay vì tạo khối mới. */
  vao?: string;
}

/** Mã khối "con trực tiếp của `trong`" trong chuỗi tổ tiên của mục — null = mục nằm thẳng trong `trong`; false = ngoài `trong`. */
function capDuoi(d: DuAn, khoi: string | undefined, trong: string | undefined): string | null | false {
  const tt = toTien(d, khoi);
  if (trong === undefined) return tt.length ? tt[tt.length - 1] : null;
  const j = tt.indexOf(trong);
  if (j < 0) return false;
  return j === 0 ? null : tt[j - 1];
}

export function gopKhoi(d0: DuAn, p: ThamSoGop): KQ {
  let d = d0;
  const trong = p.trong && d.khoi?.some((k) => k.id === p.trong) ? p.trong : undefined;
  if (p.trong && !trong) return loi(d0, `Không có khối "${p.trong}".`);
  const vao = p.vao ? d.khoi?.find((k) => k.id === p.vao) : undefined;
  if (p.vao && !vao) return loi(d0, `Không có khối "${p.vao}".`);
  let ids: string[];
  if (Array.isArray(p.ids) && p.ids.length) {
    ids = [...new Set(p.ids.filter((x) => typeof x === 'string'))];
  } else if (typeof p.tu === 'number' && typeof p.den === 'number' && Number.isFinite(p.tu) && Number.isFinite(p.den)) {
    const tu = Math.max(0, Math.min(p.tu, p.den));
    const den = Math.max(p.tu, p.den);
    if (den - tu < 0.1) return loi(d0, 'Khoảng gộp quá ngắn.');
    const cung = (x: Muc) => capDuoi(d, x.khoi, trong) !== false;
    if (p.cat !== false) { d = tachTai(d, tu, cung).duAn; d = tachTai(d, den, cung).duAn; }
    const E = 0.02;
    const dau = batDauClip(d.chuoi);
    ids = [
      ...d.chuoi.filter((c, i) => cung(c) && dau[i] >= tu - E && dau[i] + daiDung(c) <= den + E).map((c) => c.id),
      ...d.lop.filter((l) => cung(l) && l.batDau >= tu - E && l.ketThuc <= den + E).map((l) => l.id),
      ...d.videoPhu.filter((v) => cung(v) && v.batDau >= tu - E && v.batDau + daiVp(v) <= den + E).map((v) => v.id),
      ...d.amPhu.filter((m) => cung(m) && m.batDau >= tu - E && m.ketThuc <= den + E).map((m) => m.id),
    ];
  } else return loi(d0, 'Cần ids (mã mục / khối) hoặc khoảng tu–den (giây dựng).');
  if (!ids.length) return loi(d0, 'Không có mục nào để gộp.');
  // Mỗi mã ⇒ (mục) hoặc (khối). Mục thuộc khối con của `trong` ⇒ cả khối con đó đi vào khối mới.
  const nhanMuc = new Set<string>();
  const khoiVao = new Set<string>();
  const coKhoi = new Set((d.khoi ?? []).map((k) => k.id));
  for (const id of ids) {
    if (coKhoi.has(id)) {
      const cd = capDuoi(d, id, trong);
      if (cd === false || (cd === null && trong !== undefined && id === trong)) return loi(d0, `Khối "${id}" không nằm trong khối đang mở.`);
      khoiVao.add(cd ?? id);
      continue;
    }
    const m = timMuc(d, id);
    if (!m) return loi(d0, `Không có mục "${id}".`);
    const cd = capDuoi(d, m.x.khoi, trong);
    if (cd === false) return loi(d0, `Mục "${id}" không nằm trong khối đang mở.`);
    if (cd === null) nhanMuc.add(id); else khoiVao.add(cd);
  }
  if (vao) {
    khoiVao.delete(vao.id);
    for (const k of khoiVao) if (hoKhoi(d, k).has(vao.id)) return loi(d0, 'Không đưa một khối vào chính khối con của nó.');
  }
  // Clip rãnh chính của khối mới (kể cả qua khối con) phải liền nhau.
  const idKhoi = vao?.id ?? taoIdKhoi(d);
  const thu: DuAn = ganNhan({ ...d, khoi: [...(d.khoi ?? []).map((k) => (khoiVao.has(k.id) ? { ...k, cha: idKhoi } : k)), ...(vao ? [] : [{ id: idKhoi, ten: (p.ten ?? '').trim().slice(0, 60) || `Khối ${idKhoi.slice(1)}`, ...(trong ? { cha: trong } : {}) }])] }, (x) => (nhanMuc.has(x.id) ? idKhoi : false));
  const chiSo = thu.chuoi.flatMap((c, i) => (trongKhoi(thu, c, idKhoi) ? [i] : []));
  if (chiSo.length && chiSo[chiSo.length - 1] - chiSo[0] + 1 !== chiSo.length) return loi(d0, 'Clip rãnh chính trong một khối phải liền nhau — chọn các clip kề nhau (hoặc dùng khoảng tu–den).');
  return { duAn: donKhoi(thu), idMoi: idKhoi };
}

/** Tách khối: gỡ nhãn — thành viên về khối cha (hoặc cấp gốc), khối con lên một bậc. Mọi mục giữ nguyên thời điểm. */
export function tachKhoi(d: DuAn, id: string): KQ {
  const k = d.khoi?.find((x) => x.id === id);
  if (!k) return loi(d, `Không có khối "${id}".`);
  const x = ganNhan(d, (m) => (m.khoi === id ? k.cha : false));
  return { duAn: donKhoi({ ...x, khoi: (x.khoi ?? []).filter((y) => y.id !== id).map((y) => (y.cha === id ? (k.cha ? { ...y, cha: k.cha } : { id: y.id, ten: y.ten }) : y)) }) };
}

export function doiTenKhoi(d: DuAn, id: string, ten: string): KQ {
  if (!d.khoi?.some((x) => x.id === id)) return loi(d, `Không có khối "${id}".`);
  const t = ten.replace(/\u0000/g, '').trim().slice(0, 60);
  if (!t) return loi(d, 'Tên khối trống.');
  return { duAn: { ...d, khoi: d.khoi.map((x) => (x.id === id ? { ...x, ten: t } : x)) } };
}

/** Dời mọi thành viên phủ (lớp / video phủ / âm phụ) của khối đi `dt` giây. */
function doiPhu(d: DuAn, id: string, dt: number): DuAn {
  if (Math.abs(dt) < 1e-9) return d;
  const o = <M extends Muc>(x: M) => trongKhoi(d, x, id);
  return {
    ...d,
    lop: d.lop.map((l) => (o(l) ? { ...l, batDau: l.batDau + dt, ketThuc: l.ketThuc + dt } : l)),
    videoPhu: d.videoPhu.map((v) => (o(v) ? { ...v, batDau: v.batDau + dt } : v)),
    amPhu: d.amPhu.map((m) => (o(m) ? { ...m, batDau: m.batDau + dt, ketThuc: m.ketThuc + dt } : m)),
  };
}

/**
 * Dời khối tới giây dựng `batDau` (hoặc thêm `dt`). Khối có clip rãnh chính: cụm clip của khối rời chỗ rồi chèn vào chỗ nối
 * gần mốc mới nhất (như kéo clip đổi thứ tự) — thành viên phủ đi theo đúng khoảng cụm clip đã dời. Trả `dt` thật đã dời.
 */
export function diKhoi(d: DuAn, id: string, p: { dt?: number; batDau?: number }): KQ {
  const kh = khungKhoi(d, id);
  if (!kh) return loi(d, `Không có khối "${id}" (hoặc khối rỗng).`);
  const dich = typeof p.batDau === 'number' && Number.isFinite(p.batDau) ? p.batDau : kh.a + (typeof p.dt === 'number' && Number.isFinite(p.dt) ? p.dt : 0);
  if (!kh.coClip) {
    const dt = Math.max(dich, 0) - kh.a;
    return { duAn: doiPhu(d, id, dt), dt };
  }
  const chiSo = d.chuoi.flatMap((c, i) => (trongKhoi(d, c, id) ? [i] : []));
  if (chiSo[chiSo.length - 1] - chiSo[0] + 1 !== chiSo.length) return loi(d, 'Clip rãnh chính của khối không còn liền nhau — tách khối rồi gộp lại.');
  const cum = chiSo.map((i) => d.chuoi[i]);
  const conLai = d.chuoi.filter((_, i) => !chiSo.includes(i));
  const dauCu = batDauClip(d.chuoi)[chiSo[0]];
  const dauCl = batDauClip(conLai);
  // Chỗ chèn: chỗ nối của phần còn lại gần mốc mới nhất.
  let j = conLai.length;
  for (let k = 0; k < conLai.length; k += 1) if (dich < dauCl[k] + daiDung(conLai[k]) / 2) { j = k; break; }
  const chuoi = [...conLai.slice(0, j), ...cum, ...conLai.slice(j)];
  const dauMoi = j < conLai.length ? dauCl[j] : tongDaiChuoi(conLai);
  const dt = dauMoi - dauCu;
  return { duAn: doiPhu({ ...d, chuoi }, id, dt), dt };
}

/** Nhân bản cây khối `id` (định nghĩa) ⇒ bản đồ mã cũ → mã mới; gốc bản sao cùng cha với gốc. */
function nhanBanCay(d: DuAn, id: string): { khoi: Khoi[]; map: Map<string, string> } {
  const ho = hoKhoi(d, id);
  const map = new Map<string, string>();
  const co = new Set((d.khoi ?? []).map((k) => k.id));
  for (const k of d.khoi ?? []) {
    if (!ho.has(k.id)) continue;
    let n = 1;
    while (co.has(`k${n}`)) n += 1;
    co.add(`k${n}`);
    map.set(k.id, `k${n}`);
  }
  const ban = (d.khoi ?? []).filter((k) => ho.has(k.id)).map((k) => ({
    id: map.get(k.id)!,
    ten: k.id === id ? `${k.ten} (2)`.slice(0, 60) : k.ten,
    ...(k.cha ? { cha: map.get(k.cha) ?? k.cha } : {}),
  }));
  return { khoi: [...(d.khoi ?? []), ...ban], map };
}

/** Cắt khối tại giây dựng T (lưỡi dao): mọi thành viên cắt ngang T bị tách; phần SAU T thành khối mới (bản sao cây khối). */
export function catKhoi(d0: DuAn, id: string, T: number): KQ {
  const kh = khungKhoi(d0, id);
  if (!kh) return loi(d0, `Không có khối "${id}".`);
  if (!(T > kh.a + 0.05 && T < kh.b - 0.05)) return loi(d0, 'Đầu phát phải nằm TRONG khối (cách hai mép > 0,05 s) mới cắt được.');
  const { duAn: d } = tachTai(d0, T, (x) => trongKhoi(d0, x, id));
  const { khoi, map } = nhanBanCay(d, id);
  const dau = batDauClip(d.chuoi);
  const sau = new Set<string>([
    ...d.chuoi.filter((c, i) => dau[i] >= T - 1e-6).map((c) => c.id),
    ...d.lop.filter((l) => l.batDau >= T - 1e-6).map((l) => l.id),
    ...d.videoPhu.filter((v) => v.batDau >= T - 1e-6).map((v) => v.id),
    ...d.amPhu.filter((m) => m.batDau >= T - 1e-6).map((m) => m.id),
  ]);
  const x = ganNhan({ ...d, khoi }, (m) => (m.khoi && map.has(m.khoi) && sau.has(m.id) ? map.get(m.khoi)! : false));
  return { duAn: donKhoi(x), idMoi: map.get(id) };
}

/** Xoá khối: bỏ mọi thành viên; clip rãnh chính bị bỏ theo kiểu ripple (phần sau dồn lên, như "Xoá clip"). */
export function xoaKhoi(d: DuAn, id: string): KQ {
  const kh = khungKhoi(d, id);
  if (!kh) return loi(d, `Không có khối "${id}".`);
  const o = (x: Muc) => trongKhoi(d, x, id);
  if (kh.coClip && d.chuoi.every(o)) return loi(d, 'Khối chứa MỌI clip của rãnh chính — xoá sẽ làm trống bản dựng. Tách khối rồi xoá từng phần.');
  let x: DuAn = { ...d, lop: d.lop.filter((l) => !o(l)), videoPhu: d.videoPhu.filter((v) => !o(v)), amPhu: d.amPhu.filter((m) => !o(m)) };
  if (kh.coClip) {
    const dau = batDauClip(x.chuoi);
    const doan = x.chuoi.flatMap((c, i) => (o(c) ? [[dau[i], dau[i] + daiDung(c)] as [number, number]] : [])).sort((p, q) => q[0] - p[0]);
    for (const [a, b] of doan) x = xoaKhoang(x, a, b);
  }
  return { duAn: donKhoi(x) };
}

/** Mã mọi thành viên trực tiếp + gián tiếp của khối, theo loại. */
export function thanhVien(d: DuAn, id: string): Record<LoaiThanh, string[]> {
  const o = (x: Muc) => trongKhoi(d, x, id);
  return { clip: d.chuoi.filter(o).map((c) => c.id), lop: d.lop.filter(o).map((l) => l.id), videoPhu: d.videoPhu.filter(o).map((v) => v.id), amPhu: d.amPhu.filter(o).map((m) => m.id) };
}

/** Dự án của TIMELINE khi khối đóng/mở: thành viên phủ của khối đang ĐÓNG bị gom (ẩn khỏi rãnh riêng); khi mở khối `mo` ⇒
 *  chỉ hiện thành viên của nó (+ mục rời nằm trong khoảng của nó, để mục vừa thêm khi đang mở không biến mất). */
export function locTimeline(d: DuAn, mo: string | null, an?: (x: Lop | VideoPhu | AmPhu, loai: 'lop' | 'videoPhu' | 'amPhu') => boolean): DuAn {
  if (!d.khoi?.length && !an) return d;
  const kh = mo ? khungKhoi(d, mo) : null;
  const giu = (x: Lop | VideoPhu | AmPhu, a: number, b: number, loai: 'lop' | 'videoPhu' | 'amPhu') => {
    if (an?.(x, loai)) return false;
    if (!mo) return !x.khoi; // ở cấp gốc: mục trong khối nào đó ⇒ gom vào khối
    const cd = capDuoi(d, x.khoi, mo);
    if (cd === null) return true; // thành viên trực tiếp của khối đang mở
    if (cd !== false) return false; // trong khối con ⇒ gom vào khối con
    return !x.khoi && !!kh && b > kh.a && a < kh.b; // mục rời trong khoảng của khối
  };
  return {
    ...d,
    lop: d.lop.filter((l) => giu(l, l.batDau, l.ketThuc, 'lop')),
    videoPhu: d.videoPhu.filter((v) => giu(v, v.batDau, v.batDau + daiVp(v), 'videoPhu')),
    amPhu: d.amPhu.filter((m) => giu(m, m.batDau, m.ketThuc, 'amPhu')),
  };
}

