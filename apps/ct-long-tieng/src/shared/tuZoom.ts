/**
 * TỰ ZOOM THEO CON TRỎ (I6b, kiểu Screen Studio) cho video quay màn hình — phần THUẦN (có test).
 *
 * Nguồn: rãnh con trỏ `<mục>/quay/con-tro.json` (I1) — [giây video, x, y] chuẩn theo khung NGUỒN đầy đủ. Đổi sang toạ
 * độ của video chính (đã cắt `vung`) bằng `conTroSangVideo`, rồi `sinhTuZoom` tìm chỗ con trỏ DỪNG / đi chậm trong một
 * vùng ≥ ~1 s ⇒ zoom vào (tâm = giữa vùng), các chỗ dừng gần nhau (nghỉ < `nghiToiThieu`) gộp thành một lượt zoom và
 * LIA từ chỗ này sang chỗ kia, xa hơn thì zoom RA rồi mới vào lại (không zoom quá dày).
 *
 * Kết quả lưu ở clip: `tuZoom: [giây nguồn, z, cx, cy][]` — các KHOÁ. Giữa hai khoá liên tiếp mỗi thành phần đi theo
 * đường cong sin (ease in-out: vận tốc 0 ở hai đầu ⇒ không giật):  v(t) = v0 + Σ Δvᵢ · (1 − cos(π·uᵢ)) / 2,
 * uᵢ = kẹp((t − tᵢ) / (tᵢ₊₁ − tᵢ), 0, 1). CÙNG công thức ở xem trước (`giaTriZoom`) và ở bản xuất (biểu thức ffmpeg
 * `locTuZoom`) ⇒ xem trước = bản xuất.
 *
 * Khung nhìn: rộng/cao = 1/z của khung gốc (cả khung, hoặc vùng cắt của khung xuất), tâm (cx, cy) KẸP để khung không lộ
 * ra ngoài ảnh. Ở z = 1 tâm không có tác dụng (khung = cả ảnh) nên đổi tâm lúc đó vô hình.
 */

/** Một khoá: [giây NGUỒN, mức zoom ≥ 1, tâm x, tâm y] — tâm chuẩn 0..1 theo khung của nguồn. */
export type DiemZoom = [number, number, number, number];

export const ZOOM_MAC_DINH = 2;
export const ZOOM_MIN = 1.2;
export const ZOOM_MAX = 3;
/** Thời gian zoom vào / zoom ra / lia tối thiểu (giây). */
export const ZOOM_VAO = 0.7;
export const ZOOM_RA = 0.8;
export const LIA_MIN = 0.5;
/** Bước lấy mẫu lại rãnh con trỏ (giây). */
const BUOC = 0.1;

export interface TuyChonTuZoom {
  /** Mức zoom khi vào (1.2–3, mặc định 2). */
  mucDo?: number;
  /** Tối đa số lượt zoom (giữ các lượt dài nhất; 1–100, mặc định 30). */
  toiDa?: number;
  /** Con trỏ đứng trong một vùng tối thiểu bao lâu thì zoom (giây, 0.5–5, mặc định 1). */
  dungToiThieu?: number;
  /** Hai chỗ dừng cách nhau dưới mức này ⇒ giữ zoom và lia; trên ⇒ zoom ra (giây, 0.8–10, mặc định 2). */
  nghiToiThieu?: number;
}

const kep = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const so = (v: unknown, md: number, a: number, b: number) => (typeof v === 'number' && Number.isFinite(v) ? kep(v, a, b) : md);
const tron = (n: number, k: number) => Math.round(n * k) / k;

type Mau = [number, number, number];

/** Mảng mẫu [t, x, y] hợp lệ (số hữu hạn, t ≥ 0), xếp theo t; tối đa 400 000 mẫu. */
export function chuanHoaMauConTro(v: unknown): Mau[] {
  if (!Array.isArray(v)) return [];
  return v.slice(0, 400_000)
    .filter((x): x is Mau => Array.isArray(x) && x.length === 3 && x.every((y) => typeof y === 'number' && Number.isFinite(y)) && x[0] >= 0)
    .map((x) => [x[0], x[1], x[2]] as Mau)
    .sort((a, b) => a[0] - b[0]);
}

/**
 * `con-tro.json` (+ độ trễ khởi động của rãnh hình, giây) ⇒ mẫu theo toạ độ VIDEO CHÍNH: x, y chuẩn trong vùng đã cắt
 * (`vung`), t = giây của video (trừ độ trễ rãnh hình). Quay MỘT CỬA SỔ (`he` = 'man-hinh-chua-cua-so') ⇒ không biết
 * khung cửa sổ ⇒ lỗi (toạ độ không khớp hình).
 */
export function conTroSangVideo(r: unknown, lechHinh = 0): { mau: Mau[] } | { loi: string } {
  if (typeof r !== 'object' || r === null) return { loi: 'Không đọc được rãnh con trỏ.' };
  const o = r as Record<string, unknown>;
  if (o.he !== 'nguon') return { loi: 'Bản quay một CỬA SỔ: app không biết khung cửa sổ nên toạ độ con trỏ không khớp hình — tự zoom chỉ dùng được với bản quay cả màn hình.' };
  const v = Array.isArray(o.vung) && o.vung.length === 4 && o.vung.every((x) => typeof x === 'number' && Number.isFinite(x)) ? (o.vung as number[]) : null;
  const [vx, vy, vw, vh] = v && v[2] > 0.01 && v[3] > 0.01 ? v : [0, 0, 1, 1];
  const lech = Number.isFinite(lechHinh) ? lechHinh : 0;
  const mau = chuanHoaMauConTro(o.mau)
    .map(([t, x, y]) => [tron(t - lech, 1000), tron((x - vx) / vw, 1e4), tron((y - vy) / vh, 1e4)] as Mau)
    .filter((m) => m[0] >= 0);
  if (mau.length < 2) return { loi: 'Rãnh con trỏ trống (quay quá ngắn, hoặc không quay màn hình).' };
  return { mau };
}

/** Vị trí con trỏ ở giây t (nội suy tuyến tính giữa các mẫu; kẹp hai đầu). `i` = gợi ý chỉ số để quét tuần tự. */
function viTri(mau: Mau[], t: number, i: { k: number }): [number, number] {
  while (i.k + 1 < mau.length && mau[i.k + 1][0] <= t) i.k += 1;
  const a = mau[i.k];
  if (t <= a[0] || i.k + 1 >= mau.length) return [a[1], a[2]];
  const b = mau[i.k + 1];
  const u = (t - a[0]) / Math.max(1e-6, b[0] - a[0]);
  return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
}

/** Chỗ con trỏ dừng: [a, b] giây + tâm vùng. */
export interface ChoDung { a: number; b: number; cx: number; cy: number }

/** Tìm các chỗ con trỏ đứng trong một ô ≤ `canh` (mỗi chiều) ít nhất `dungMin` giây, trong khung (0..1). */
export function timChoDung(mau: Mau[], canh: number, dungMin: number): ChoDung[] {
  if (mau.length < 2) return [];
  const t0 = mau[0][0];
  const t1 = mau[mau.length - 1][0];
  const ds: Mau[] = [];
  const g = { k: 0 };
  for (let k = 0; t0 + k * BUOC <= t1 + 1e-9; k += 1) {
    const t = t0 + k * BUOC;
    const [x, y] = viTri(mau, t, g);
    ds.push([t, x, y]);
  }
  const trong = (m: Mau) => m[1] >= -0.01 && m[1] <= 1.01 && m[2] >= -0.01 && m[2] <= 1.01;
  const ra: ChoDung[] = [];
  let i = 0;
  while (i < ds.length) {
    if (!trong(ds[i])) { i += 1; continue; }
    let [x0, x1, y0, y1] = [ds[i][1], ds[i][1], ds[i][2], ds[i][2]];
    let j = i;
    while (j + 1 < ds.length && trong(ds[j + 1])) {
      const [, x, y] = ds[j + 1];
      const nx0 = Math.min(x0, x); const nx1 = Math.max(x1, x); const ny0 = Math.min(y0, y); const ny1 = Math.max(y1, y);
      if (nx1 - nx0 > canh || ny1 - ny0 > canh) break;
      [x0, x1, y0, y1] = [nx0, nx1, ny0, ny1];
      j += 1;
    }
    // Bỏ phần con trỏ còn đang TRÔI vào ô (cuối đường đi tới) — zoom bắt đầu lúc nó thật sự đứng lại.
    // (Trung bình theo thời gian: chỗ đứng yên chiếm phần lớn nên đuôi đường đi tới lệch xa trung bình.)
    let mx = 0;
    let my = 0;
    for (let k = i; k <= j; k += 1) { mx += ds[k][1]; my += ds[k][2]; }
    mx /= j - i + 1;
    my /= j - i + 1;
    let a = i;
    while (a < j && Math.max(Math.abs(ds[a][1] - mx), Math.abs(ds[a][2] - my)) > canh * 0.3) a += 1;
    if (ds[j][0] - ds[a][0] >= dungMin - 1e-9) {
      // Tâm = trung bình phần đã đứng lại (cả ô vẫn gọn trong nửa khung zoom quanh tâm này).
      let sx = 0;
      let sy = 0;
      for (let k = a; k <= j; k += 1) { sx += ds[k][1]; sy += ds[k][2]; }
      ra.push({ a: tron(ds[a][0], 1000), b: tron(ds[j][0], 1000), cx: kep(sx / (j - a + 1), 0, 1), cy: kep(sy / (j - a + 1), 0, 1) });
      i = j + 1;
    } else i += 1;
  }
  return ra;
}

/** Tâm kẹp để khung 1/z quanh tâm nằm trọn trong ảnh. */
export function kepTam(z: number, c: number): number {
  const n = 1 / (2 * Math.max(1, z));
  return kep(c, n, 1 - n);
}

/**
 * Rãnh con trỏ (toạ độ video chính) ⇒ các khoá zoom. Không có chỗ dừng nào ⇒ [].
 * Lượt zoom: vào trong `ZOOM_VAO` giây từ lúc con trỏ dừng, giữ, lia sang chỗ dừng kế (nếu nghỉ < `nghiToiThieu`),
 * ra trong `ZOOM_RA` giây khi con trỏ rời chỗ dừng cuối của lượt.
 */
export function sinhTuZoom(mauVao: Mau[], o: TuyChonTuZoom = {}): DiemZoom[] {
  const z = so(o.mucDo, ZOOM_MAC_DINH, ZOOM_MIN, ZOOM_MAX);
  const toiDa = Math.round(so(o.toiDa, 30, 1, 100));
  const dungMin = so(o.dungToiThieu, 1, 0.5, 5);
  const nghi = so(o.nghiToiThieu, 2, 0.8, 10);
  const mau = chuanHoaMauConTro(mauVao);
  // Ô dừng = nửa khung zoom: con trỏ lượn trong đó vẫn luôn nằm gọn trong khung đã phóng.
  const cho = timChoDung(mau, 0.5 / z, dungMin);
  if (!cho.length) return [];
  // Gộp chỗ dừng gần nhau thành lượt (giữ zoom, lia).
  const luot: ChoDung[][] = [];
  for (const c of cho) {
    const cuoi = luot[luot.length - 1];
    if (cuoi && c.a - cuoi[cuoi.length - 1].b < nghi) cuoi.push(c);
    else luot.push([c]);
  }
  const giu = luot.map((l, i) => ({ l, i, dai: l[l.length - 1].b - l[0].a }))
    .sort((a, b) => b.dai - a.dai).slice(0, toiDa).sort((a, b) => a.i - b.i).map((x) => x.l);
  const ra: DiemZoom[] = [];
  const them = (t: number, zz: number, cx: number, cy: number) => {
    const truoc = ra[ra.length - 1];
    const tt = truoc && t < truoc[0] + 0.02 ? truoc[0] + 0.02 : t;
    ra.push([tron(Math.max(0, tt), 1000), tron(zz, 1000), tron(kepTam(z, cx), 1e4), tron(kepTam(z, cy), 1e4)]);
  };
  for (const l of giu) {
    const dau = l[0];
    them(dau.a, 1, dau.cx, dau.cy);
    them(dau.a + ZOOM_VAO, z, dau.cx, dau.cy);
    for (let k = 1; k < l.length; k += 1) {
      const p = l[k - 1];
      const q = l[k];
      let a = p.b;
      let b = q.a;
      if (b - a < LIA_MIN) { const giua = (a + b) / 2; a = giua - LIA_MIN / 2; b = giua + LIA_MIN / 2; }
      them(a, z, p.cx, p.cy);
      them(b, z, q.cx, q.cy);
    }
    const cuoi = l[l.length - 1];
    them(cuoi.b, z, cuoi.cx, cuoi.cy);
    them(cuoi.b + ZOOM_RA, 1, cuoi.cx, cuoi.cy);
  }
  return ra;
}

/** Khoá zoom hợp lệ (để lưu trong dự án): t ≥ 0 tăng dần thật sự, z 1..4, tâm 0..1; tối đa 4000 khoá. Rỗng ⇒ undefined. */
export function chuanHoaTuZoom(v: unknown): DiemZoom[] | undefined {
  if (!Array.isArray(v)) return undefined;
  const ra: DiemZoom[] = [];
  const ds = v.slice(0, 4000)
    .filter((x): x is DiemZoom => Array.isArray(x) && x.length === 4 && x.every((y) => typeof y === 'number' && Number.isFinite(y)))
    .map((x) => [Math.max(0, x[0]), kep(x[1], 1, 4), kep(x[2], 0, 1), kep(x[3], 0, 1)] as DiemZoom)
    .sort((a, b) => a[0] - b[0]);
  for (const d of ds) if (!ra.length || d[0] > ra[ra.length - 1][0] + 1e-4) ra.push(d);
  return ra.length && ra.some((d) => d[1] > 1.001) ? ra : undefined;
}

/** Giá trị (z, tâm) ở giây NGUỒN t — đường cong sin giữa các khoá (cùng công thức với biểu thức ffmpeg). */
export function giaTriZoom(diem: DiemZoom[], t: number): { z: number; cx: number; cy: number } {
  if (!diem.length) return { z: 1, cx: 0.5, cy: 0.5 };
  let [, z, cx, cy] = diem[0];
  for (let i = 0; i + 1 < diem.length; i += 1) {
    const a = diem[i];
    if (t <= a[0]) break;
    const b = diem[i + 1];
    const e = (1 - Math.cos(Math.PI * kep((t - a[0]) / Math.max(1e-6, b[0] - a[0]), 0, 1))) / 2;
    z += (b[1] - a[1]) * e;
    cx += (b[2] - a[2]) * e;
    cy += (b[3] - a[3]) * e;
  }
  return { z: Math.max(1, z), cx, cy };
}

/** Khung nhìn (chuẩn 0..1 của khung gốc) ứng với mức z, tâm (cx, cy): rộng = cao = 1/z, tâm kẹp trong ảnh. */
export function khungZoom(z: number, cx: number, cy: number): { x: number; y: number; w: number; h: number } {
  const w = 1 / Math.max(1, z);
  return { x: kep(cx - w / 2, 0, 1 - w), y: kep(cy - w / 2, 0, 1 - w), w, h: w };
}

/** Vùng gốc (px nguồn: cả khung hoặc vùng cắt của khung xuất) ⇒ vùng nguồn đang nhìn khi zoom (z, tâm theo khung NGUỒN). */
export function vungSauZoom(goc: { x: number; y: number; rong: number; cao: number }, rongNguon: number, caoNguon: number, zm: { z: number; cx: number; cy: number }): { x: number; y: number; rong: number; cao: number } {
  const k = khungZoom(zm.z, (zm.cx * rongNguon - goc.x) / goc.rong, (zm.cy * caoNguon - goc.y) / goc.cao);
  return { x: goc.x + k.x * goc.rong, y: goc.y + k.y * goc.cao, rong: goc.rong * k.w, cao: goc.cao * k.h };
}

/** Zoom của clip ở giây nguồn t; null nếu clip không tự zoom hoặc đang ở z ≈ 1. */
export function zoomCuaClip(c: { tuZoom?: DiemZoom[] }, tn: number): { z: number; cx: number; cy: number } | null {
  if (!c.tuZoom?.length) return null;
  const g = giaTriZoom(c.tuZoom, tn);
  return g.z > 1.0005 ? g : null;
}

/** Các khoá của khúc [a, b] giây nguồn (giữ một khoá trước a và một sau b để nội suy trong khúc vẫn đúng y hệt). */
export function catTheoKhuc(diem: DiemZoom[], a: number, b: number): DiemZoom[] {
  let dau = 0;
  while (dau + 1 < diem.length && diem[dau + 1][0] <= a) dau += 1;
  let cuoi = diem.length - 1;
  while (cuoi - 1 >= 0 && diem[cuoi - 1][0] >= b) cuoi -= 1;
  const ra = diem.slice(dau, cuoi + 1);
  // Khúc nằm trọn trong vùng z = 1 (trước/sau mọi lượt, hoặc giữa hai lượt) ⇒ không zoom gì.
  return ra.some((d, i) => d[1] > 1.001 || (i + 1 < ra.length && ra[i + 1][1] > 1.001)) ? ra : [];
}

/** Tóm tắt các lượt zoom (giây nguồn) — cho Trợ lý / giao diện. */
export function tomTatTuZoom(diem: DiemZoom[]): Array<{ tu: number; den: number; z: number; soChoDung: number }> {
  const ra: Array<{ tu: number; den: number; z: number; soChoDung: number }> = [];
  let mo: { tu: number; z: number; tam: Set<string> } | null = null;
  for (const d of diem) {
    if (d[1] > 1.001) {
      mo ??= { tu: d[0], z: 0, tam: new Set() };
      mo.z = Math.max(mo.z, d[1]);
      mo.tam.add(`${d[2]},${d[3]}`);
    } else if (mo) { ra.push({ tu: mo.tu, den: d[0], z: mo.z, soChoDung: mo.tam.size }); mo = null; }
  }
  if (mo) ra.push({ tu: mo.tu, den: diem[diem.length - 1][0], z: mo.z, soChoDung: mo.tam.size });
  return ra;
}

// ── Bản xuất (ffmpeg) ───────────────────────────────────────────────────────

const so6 = (n: number) => String(Math.round(n * 1e6) / 1e6);

/** Biểu thức ffmpeg (biến `t`) của một thành phần đi theo đường cong sin giữa các khoá {t, v}. Không có dấu `:`. */
export function bieuThucMem(ds: Array<{ t: number; v: number }>): string {
  if (!ds.length) return '0';
  let e = so6(ds[0].v);
  for (let i = 0; i + 1 < ds.length; i += 1) {
    const a = ds[i];
    const b = ds[i + 1];
    const dv = b.v - a.v;
    if (Math.abs(dv) < 1e-7) continue;
    const d = Math.max(1e-3, b.t - a.t);
    e += `${dv < 0 ? '-' : '+'}${so6(Math.abs(dv) / 2)}*(1-cos(PI*clip((t-${so6(a.t)})/${so6(d)},0,1)))`;
  }
  return e;
}

/**
 * Bộ lọc zoom lên luồng đã ở khung ra W×H: phóng ảnh lên S = W·z(t) (scale eval=frame) rồi cắt lại W×H quanh tâm (x, y
 * chuẩn 0..1 CỦA KHUNG RA), kẹp trong ảnh. `diem.t` = giây của LUỒNG (sau đổi tốc độ). Cần khung đều (đặt SAU `fps`):
 * khung VFR đứng yên lâu thì zoom không có khung nào để chạy. Không có khoá nào > 1 ⇒ ''.
 */
export function locTuZoom(diem: Array<{ t: number; z: number; x: number; y: number }>, W: number, H: number): string {
  if (!diem.some((d) => d.z > 1.0005)) return '';
  const Z = bieuThucMem(diem.map((d) => ({ t: d.t, v: d.z })));
  const X = bieuThucMem(diem.map((d) => ({ t: d.t, v: d.x })));
  const Y = bieuThucMem(diem.map((d) => ({ t: d.t, v: d.y })));
  const Sw = `2*trunc(${W}*max(1,${Z})/2)`;
  const Sh = `2*trunc(${H}*max(1,${Z})/2)`;
  return `scale=w='${Sw}':h='${Sh}':eval=frame:flags=bicubic,crop=${W}:${H}:'clip((${X})*${Sw}-${W / 2},0,${Sw}-${W})':'clip((${Y})*${Sh}-${H / 2},0,${Sh}-${H})',setsar=1`;
}

/**
 * Khoá zoom của clip ⇒ khoá cho bản xuất: tâm đổi sang toạ độ chuẩn của KHUNG RA (cả khung nguồn khi giãn, vùng cắt khi
 * cắt cho đầy). Nền mờ ⇒ không zoom. `rN`/`cN` = kích thước nguồn (px).
 */
export function zoomRaKhung(diem: DiemZoom[] | undefined, vua: { kieu: string; x?: number; y?: number; rong?: number; cao?: number }, rN: number, cN: number): { zoom?: Array<{ t: number; z: number; x: number; y: number }> } {
  if (!diem?.length || vua.kieu === 'nen-mo') return {};
  const g = vua.kieu === 'cat' && vua.rong && vua.cao ? { x: vua.x ?? 0, y: vua.y ?? 0, rong: vua.rong, cao: vua.cao } : { x: 0, y: 0, rong: rN, cao: cN };
  return { zoom: diem.map(([t, z, cx, cy]) => ({ t, z, x: (cx * rN - g.x) / g.rong, y: (cy * cN - g.y) / g.cao })) };
}
