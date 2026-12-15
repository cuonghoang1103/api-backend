/**
 * L1 — CHỈ MỤC HIỂU VIDEO (phần THUẦN: schema, gộp cảnh, phân tích lời / âm, highlight heuristic, tóm tắt cho AI).
 *
 * Main (`main/hieuVideo.ts`) đo thô bằng công cụ cục bộ, miễn phí: ffmpeg (điểm đổi cảnh từng khung, tiếng 16 kHz),
 * Apple Vision (`ctlt-tach-nguoi --hieu`: mặt, người, nhãn phân loại, chữ OCR, vùng nổi bật, động vật), Whisper mlx (mốc
 * từ — đọc `.tu.json` sẵn có hoặc chép lời nếu đã cài) và bắt nhịp JS (`shared/nhip`). Tệp này biến số đo thô thành
 * JSON GỌN có phiên bản (`<mục>/hieu-video.json`) và câu tóm tắt ít token cho công cụ MCP `hieu_video`.
 *
 * CHƯA CÓ (nói thật, không bịa): tách người nói (diarization) — không có model cục bộ miễn phí đủ nhẹ không cần token
 * HuggingFace ⇒ `loi.nguoiNoi = null`. Mô tả cảnh là NHÃN của Vision (tiếng Anh, vd "document", "people"), không phải câu
 * văn do model ngôn ngữ viết.
 */
import { laTuDem, type TuNoi } from './lamSachTieng';
import type { VungAm } from './locLoiBia';

/** Đổi khi cấu trúc JSON đổi (bên đọc kiểm). */
export const SCHEMA_HIEU = 1;
/** Đổi khi cách đo / ngưỡng đổi ⇒ bộ đệm cũ tự hết hạn. */
export const BO_PHAN_TICH_HIEU = 'l1.1';
export const TEP_HIEU = 'hieu-video.json';
export const TEP_LUOI_HIEU = 'hieu-video.jpg';

export type Hop = [number, number, number, number];

/** Một khung Vision (một dòng của `--hieu`), `t` = giây nguồn. */
export interface KhungVision {
  t: number;
  m?: number[][];
  n?: number[][];
  c?: Array<[string, number]>;
  o?: Array<[string, number, number[]]>;
  s?: number[] | null;
  d?: number;
}

export type MucChuyenDong = 'tinh' | 'nhe' | 'manh';

export interface CanhHieu {
  i: number;
  a: number;
  b: number;
  /** Điểm đổi khung trung bình (0..1, scene score của ffmpeg) trong cảnh — thước đo chuyển động / máy rung / lia. */
  chuyenDong: number;
  mucCD: MucChuyenDong;
  /** Số người / mặt nhiều nhất thấy cùng lúc (0 = không thấy). */
  nguoi: number;
  mat: number;
  /** Cỡ mặt lớn nhất: can (mặt ≥ 35% cao khung) · trung · xa; null = không có mặt. */
  coMat: 'can' | 'trung' | 'xa' | null;
  /** Chữ trên màn hình (OCR, đã gộp trùng, ≤ 8 dòng). */
  chu: string[];
  /** Nhãn phân loại của Vision (tiếng Anh) xếp theo độ tin. */
  nhan: string[];
  /** Vùng nổi bật (attention saliency) của khung giữa cảnh, chuẩn 0..1 gốc trên-trái. */
  noiBat: Hop | null;
  dongVat: number;
  /** Khung đại diện (giây nguồn) — ô trong contact sheet. */
  tDaiDien: number;
}

export type LoaiNgap = 'tu-dem' | 'lap' | 'ngung' | 'noi-hong';
export interface NgapHieu { a: number; b: number; loai: LoaiNgap; chu: string }

export interface CauHieu {
  a: number;
  b: number;
  chu: string;
  /** Từ / giây. */
  tocDo: number;
  /** Âm lượng trung bình phần có tiếng (dBFS). */
  dB: number;
  /** Cao độ trung vị (Hz) của khung hữu thanh; null = không đo được. */
  caoDo: number | null;
  /** Từ được nhấn giọng (to hơn / cao hơn hẳn phần còn lại của câu). */
  nhan: string[];
}

export interface LoiHieu {
  co: boolean;
  nguon: 'tu.json' | 'whisper' | null;
  ngonNgu: string | null;
  soTu: number;
  /** Từ / giây trung bình phần nói. */
  tocDoTB: number | null;
  cau: CauHieu[];
  ngap: NgapHieu[];
  /** Tách người nói: CHƯA CÓ (không có model cục bộ miễn phí phù hợp) — luôn null, xem ghiChu. */
  nguoiNoi: null;
  ghiChu: string[];
}

export interface AmHieu {
  vung: Array<{ a: number; b: number; loai: 'noi' | 'nhac' }>;
  lang: Array<[number, number]>;
  /** Sàn ồn (phân vị 10, dBFS) — cao hơn ~−50 là nền ồn rõ. */
  onNen: number;
  dBTB: number;
  /** Có nhạc / tiếng nền liên tục dưới giọng nói (đo ở khe giữa các từ). */
  nenDuoiGiong: boolean | null;
  giayNhac: number;
  bpm: number | null;
  soNhip: number;
  /** Ô 1 s to nhất (cao trào âm lượng), giây nguồn. */
  dinh: number[];
  /** Chỗ có dấu hiệu cười (theo lời chép: "haha", "(cười)"…). */
  cuoi: number[];
}

export interface HighlightHieu { a: number; b: number; diem: number; ly: string[]; chu?: string }

export interface ChiMucVideo {
  schema: typeof SCHEMA_HIEU;
  boPhanTich: string;
  tao: string;
  /** Dấu vân tay tệp nguồn (sha256 của kích thước + 3 mẫu 4 MB đầu / giữa / cuối). */
  vanTay: string;
  /** Khoá phần lời (mtime + cỡ của `.tu.json` dùng) — đổi ⇒ chỉ tính lại phần lời / highlight. */
  khoaLoi: string;
  tep: string;
  thoiLuong: number;
  rong: number | null;
  cao: number | null;
  loi: LoiHieu;
  canh: CanhHieu[];
  am: AmHieu;
  highlight: HighlightHieu[];
  luoi: { tep: string; o: number[] } | null;
  /** Thời gian lập chỉ mục (giây) theo bước — để đo. */
  doMat: Record<string, number>;
}

const tron = (x: number, k = 2) => Math.round(x * 10 ** k) / 10 ** k;
const trungVi = (a: number[]): number => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const phanVi = (a: ArrayLike<number>, p: number): number => { const s = Array.from(a).sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : -99; };

/** Khoá bộ đệm: vân tay tệp + phiên bản bộ phân tích + schema. */
export const khoaCacheHieu = (vanTay: string): string => `${vanTay}|${BO_PHAN_TICH_HIEU}|s${SCHEMA_HIEU}`;
export const conHan = (cm: Pick<ChiMucVideo, 'schema' | 'boPhanTich' | 'vanTay'> | null | undefined, vanTay: string): boolean =>
  !!cm && cm.schema === SCHEMA_HIEU && cm.boPhanTich === BO_PHAN_TICH_HIEU && cm.vanTay === vanTay;

/** Đọc dòng `metadata=print` của ffmpeg (`pts_time:…` rồi `lavfi.scene_score=…`) ⇒ [{t, s}]. */
export function docDiemCanh(van: string): Array<{ t: number; s: number }> {
  const ra: Array<{ t: number; s: number }> = [];
  let t: number | null = null;
  for (const d of van.split('\n')) {
    const m = /pts_time:([\d.]+)/.exec(d);
    if (m) { t = Number(m[1]); continue; }
    const s = /lavfi\.scene_score=([\d.]+)/.exec(d);
    if (s && t !== null) { ra.push({ t, s: Number(s[1]) }); t = null; }
  }
  return ra;
}

// Ngưỡng đo 16/12 trên scene score 10 fps / 320 px: slide đứng 0,0001–0,0002; hoạt hình / testsrc trôi 0,001–0,002;
// cảnh quay tay / chuyển động nhanh ≥ 0,01. (Scene score ffmpeg bị nén mạnh — không so với ngưỡng cắt cảnh.)
export const mucCD = (x: number): MucChuyenDong => (x < 0.0008 ? 'tinh' : x < 0.006 ? 'nhe' : 'manh');

/**
 * Cắt cảnh từ điểm đổi khung: điểm ≥ `nguong` (0,1 — đo 16/12: slide bài giảng đổi trang chỉ 0,1–0,23; cắt cứng 0,3–1) VÀ nổi hẳn trên nền quanh nó (≥ 3× trung vị ±2 s — máy lia / người cử động
 * đều không thành chuỗi cảnh vụn), cách cảnh trước ≥ `toiThieu` s.
 */
export function catCanh(diem: Array<{ t: number; s: number }>, tong: number, nguong = 0.1, toiThieu = 0.8): Array<{ a: number; b: number; chuyenDong: number }> {
  const cat: number[] = [];
  for (let i = 0; i < diem.length; i += 1) {
    const { t, s } = diem[i];
    if (s < nguong || t < toiThieu || tong - t < 0.3) continue;
    const quanh = diem.filter((x, j) => j !== i && Math.abs(x.t - t) <= 2).map((x) => x.s);
    if (quanh.length && s < 3 * trungVi(quanh)) continue;
    const truoc = cat[cat.length - 1] ?? 0;
    if (t - truoc < toiThieu) {
      // Hai điểm sát nhau: giữ điểm cao hơn.
      if (cat.length && s > (diem.find((x) => x.t === truoc)?.s ?? 0)) cat[cat.length - 1] = t;
      continue;
    }
    cat.push(t);
  }
  const moc = [0, ...cat, tong];
  const ra: Array<{ a: number; b: number; chuyenDong: number }> = [];
  for (let k = 0; k + 1 < moc.length; k += 1) {
    const a = moc[k];
    const b = moc[k + 1];
    const trong = diem.filter((x) => x.t > a + 0.05 && x.t < b - 0.05 && !cat.includes(x.t)).map((x) => x.s);
    // Trung bình cắt đuôi 10% (một cú chớp sáng không biến cảnh tĩnh thành "mạnh").
    const s = [...trong].sort((x, y) => x - y).slice(0, Math.max(1, Math.ceil(trong.length * 0.9)));
    ra.push({ a: tron(a), b: tron(b), chuyenDong: s.length ? tron(s.reduce((x, y) => x + y, 0) / s.length, 4) : 0 });
  }
  return ra;
}

const chuanChu = (s: string) => s.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, '');

/** Gộp chữ OCR trùng (cùng chữ sau khi bỏ dấu câu, hoặc một dòng chứa dòng kia) — giữ bản tin cao, xếp theo số lần thấy. */
export function gopChuOcr(ds: Array<[string, number]>, toiDa = 8): string[] {
  const nhom: Array<{ khoa: string; chu: string; tin: number; lan: number }> = [];
  for (const [chu0, tin] of ds) {
    const chu = chu0.trim().replace(/\s+/g, ' ');
    const k = chuanChu(chu);
    if (k.length < 2) continue;
    const g = nhom.find((x) => x.khoa === k || (k.length >= 6 && x.khoa.length >= 6 && (x.khoa.includes(k) || k.includes(x.khoa))));
    if (g) { g.lan += 1; if (tin > g.tin || (tin === g.tin && chu.length > g.chu.length)) { g.chu = chu; g.tin = tin; g.khoa = k.length > g.khoa.length ? k : g.khoa; } }
    else nhom.push({ khoa: k, chu, tin, lan: 1 });
  }
  return nhom.sort((x, y) => y.lan - x.lan || y.tin - x.tin).slice(0, toiDa).map((x) => x.chu.slice(0, 80));
}

/** Gộp các khung Vision vào từng cảnh. */
export function gopCanh(canh: Array<{ a: number; b: number; chuyenDong: number }>, khung: KhungVision[]): CanhHieu[] {
  return canh.map((c, i) => {
    let ks = khung.filter((k) => k.t >= c.a && k.t < c.b);
    if (!ks.length) {
      // Cảnh ngắn hơn bước lấy mẫu ⇒ khung gần giữa cảnh nhất.
      const giua = (c.a + c.b) / 2;
      const gan = khung.reduce<KhungVision | null>((g, k) => (!g || Math.abs(k.t - giua) < Math.abs(g.t - giua) ? k : g), null);
      ks = gan && Math.abs(gan.t - giua) <= Math.max(2, (c.b - c.a)) ? [gan] : [];
    }
    const mat = Math.max(0, ...ks.map((k) => k.m?.length ?? 0));
    const nguoi = Math.max(mat, ...ks.map((k) => k.n?.length ?? 0));
    const caoMat = ks.map((k) => Math.max(0, ...(k.m ?? []).map((h) => h[3] ?? 0))).filter((x) => x > 0);
    const cm = caoMat.length ? trungVi(caoMat) : 0;
    const diemNhan = new Map<string, number>();
    for (const k of ks) for (const [ten, tin] of k.c ?? []) diemNhan.set(ten, (diemNhan.get(ten) ?? 0) + tin);
    const nhan = [...diemNhan.entries()].filter(([, d]) => d / Math.max(1, ks.length) >= 0.3).sort((x, y) => y[1] - x[1]).slice(0, 4).map(([t]) => t);
    const giua = ks.length ? ks[Math.floor(ks.length / 2)] : null;
    const s = giua?.s;
    return {
      i: i + 1, a: c.a, b: c.b, chuyenDong: c.chuyenDong, mucCD: mucCD(c.chuyenDong), nguoi, mat,
      coMat: cm <= 0 ? null : cm >= 0.35 ? 'can' : cm >= 0.12 ? 'trung' : 'xa',
      // Cảnh dài (slide lật dần, màn hình code) thêm 1 dòng mỗi 10 s, trần 20.
      chu: gopChuOcr(ks.flatMap((k) => (k.o ?? []).map((o) => [o[0], o[1]] as [string, number])), Math.min(20, Math.max(8, Math.ceil((c.b - c.a) / 10)))),
      nhan, noiBat: s && s.length === 4 ? (s.map((x) => tron(x, 3)) as Hop) : null,
      dongVat: Math.max(0, ...ks.map((k) => k.d ?? 0)),
      tDaiDien: tron(giua ? giua.t : (c.a + c.b) / 2),
    };
  });
}

// ── Âm thanh ──────────────────────────────────────────────────────────────────

/** dBFS của từng khung RMS (sàn −90: im số tuyệt đối không kéo sàn ồn xuống −180). */
export const sangDb = (rms: ArrayLike<number>): Float32Array => Float32Array.from(Array.from(rms), (r) => Math.max(-90, 20 * Math.log10(r + 1e-9)));

/**
 * Cao độ (Hz) của một khung bằng tự tương quan chuẩn hoá (75–400 Hz, giọng người). Khung không đủ tuần hoàn (vô thanh,
 * ồn, im) ⇒ null.
 */
export function caoDoKhung(am: Float32Array, sr: number, i0: number, n: number): number | null {
  const lo = Math.floor(sr / 400);
  const hi = Math.min(Math.ceil(sr / 75), n - 1);
  if (i0 + n > am.length || hi <= lo) return null;
  let e0 = 0;
  for (let i = 0; i < n; i += 1) e0 += am[i0 + i] * am[i0 + i];
  if (e0 / n < 1e-6) return null;
  let tot = 0;
  let lag = 0;
  for (let L = lo; L <= hi; L += 1) {
    let s = 0;
    let e1 = 0;
    let e2 = 0;
    for (let i = 0; i + L < n; i += 1) { const x = am[i0 + i]; const y = am[i0 + i + L]; s += x * y; e1 += x * x; e2 += y * y; }
    const r = s / Math.sqrt(e1 * e2 + 1e-12);
    if (r > tot) { tot = r; lag = L; }
  }
  return tot >= 0.55 && lag ? tron(sr / lag, 1) : null;
}

const LAU = /\b(ha(ha)+|hì\s?hì|hehe+|ahaha+|lol)\b|\((cười|laugh\w*)\)|\[(cười|laugh\w*)\]/iu;

/** Phân tích âm thanh từ vùng VAD (`vungAm`), dB từng khung, mốc từ (khe giữa từ để dò nhạc nền). */
export function phanTichAm(
  vung: VungAm[], db: Float32Array, khung: number, tu: TuNoi[], nhip: { bpm: number | null; soNhip: number } | null, cauChu: Array<{ a: number; chu: string }>,
): AmHieu {
  const tong = db.length * khung;
  const lang: Array<[number, number]> = [];
  let truoc = 0;
  for (const v of [...vung].sort((x, y) => x.a - y.a)) { if (v.a - truoc >= 0.6) lang.push([tron(truoc), tron(v.a)]); truoc = Math.max(truoc, v.b); }
  if (tong - truoc >= 0.6) lang.push([tron(truoc), tron(tong)]);
  const onNen = tron(phanVi(db, 0.1), 1);
  const coTieng = Array.from(db).filter((x) => x > onNen + 6);
  const dBTB = tron(coTieng.length ? coTieng.reduce((a, b) => a + b, 0) / coTieng.length : onNen, 1);
  // Khe ≥ 0,25 s giữa hai từ liền: còn tiếng to đều (≥ sàn + 12 dB và > −45 dBFS) ⇒ nền (nhạc / ồn) dưới giọng.
  const khe: number[] = [];
  for (let i = 1; i < tu.length; i += 1) {
    const a = tu[i - 1].b + 0.05;
    const b = tu[i].a - 0.05;
    if (b - a < 0.15) continue;
    for (let k = Math.floor(a / khung); k < Math.min(db.length, Math.ceil(b / khung)); k += 1) khe.push(db[k]);
  }
  const nenDuoiGiong = khe.length < 20 ? null : (() => { const m = trungVi(khe); return m > onNen + 12 && m > -45; })();
  // Đỉnh: ô 1 s có dB trung bình cao nhất (không gần nhau < 5 s), ≤ 5.
  const w = Math.max(1, Math.round(1 / khung));
  const o: Array<{ t: number; d: number }> = [];
  for (let k = 0; k + w <= db.length; k += w) { let s = 0; for (let j = k; j < k + w; j += 1) s += db[j]; o.push({ t: k * khung, d: s / w }); }
  const dinh: number[] = [];
  for (const x of [...o].sort((p, q) => q.d - p.d)) {
    if (dinh.length >= 5 || x.d < dBTB + 3) break;
    if (dinh.every((t) => Math.abs(t - x.t) >= 5)) dinh.push(tron(x.t, 1));
  }
  return {
    vung: vung.map((v) => ({ a: tron(v.a), b: tron(v.b), loai: v.loai })), lang, onNen, dBTB, nenDuoiGiong,
    giayNhac: tron(vung.filter((v) => v.loai === 'nhac').reduce((s, v) => s + v.b - v.a, 0), 1),
    bpm: nhip?.bpm ? tron(nhip.bpm, 0) : null, soNhip: nhip?.soNhip ?? 0,
    dinh: dinh.sort((x, y) => x - y),
    cuoi: cauChu.filter((c) => LAU.test(c.chu)).map((c) => tron(c.a, 1)),
  };
}

// ── Lời nói ───────────────────────────────────────────────────────────────────

const chuanTu = (w: string) => w.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, '');

/** Chia từ thành câu: theo câu phụ đề có sẵn (`cau`) hoặc theo dấu câu / khoảng ngừng ≥ 0,7 s. */
export function chiaCau(tu: TuNoi[], cau?: Array<{ a: number; b: number; chu: string }> | null): Array<{ a: number; b: number; chu: string; tu: TuNoi[] }> {
  if (cau?.length) {
    return cau.map((c) => ({ ...c, tu: tu.filter((w) => w.a >= c.a - 0.15 && w.a < c.b) }));
  }
  const ra: Array<{ a: number; b: number; chu: string; tu: TuNoi[] }> = [];
  let hien: TuNoi[] = [];
  const day = () => { if (hien.length) ra.push({ a: hien[0].a, b: hien[hien.length - 1].b, chu: hien.map((w) => w.w.trim()).join(' '), tu: hien }); hien = []; };
  for (const w of tu) {
    const cuoi = hien[hien.length - 1];
    if (cuoi && (w.a - cuoi.b >= 0.7 || hien.length >= 30)) day();
    hien.push(w);
    if (/[.!?…]$/.test(w.w.trim())) day();
  }
  day();
  return ra;
}

/** Ngập ngừng: từ đệm (ờ, à, um…), lặp từ / lặp cụm 2 từ, ngừng giữa câu ≥ 0,8 s, từ nói hỏng (xác suất Whisper thấp). */
export function timNgap(tu: Array<TuNoi & { p?: number }>, cauRanh: Array<{ a: number; b: number }>): NgapHieu[] {
  const ra: NgapHieu[] = [];
  for (let i = 0; i < tu.length; i += 1) {
    const w = tu[i];
    const k = chuanTu(w.w);
    if (laTuDem(w.w)) { ra.push({ a: w.a, b: w.b, loai: 'tu-dem', chu: w.w.trim() }); continue; }
    if (i > 0 && k && k === chuanTu(tu[i - 1].w) && w.a - tu[i - 1].b < 0.8) ra.push({ a: tu[i - 1].a, b: w.b, loai: 'lap', chu: `${tu[i - 1].w.trim()} ${w.w.trim()}` });
    else if (i >= 3 && k && `${chuanTu(tu[i - 3].w)} ${chuanTu(tu[i - 2].w)}` === `${chuanTu(tu[i - 1].w)} ${k}` && chuanTu(tu[i - 3].w)) {
      ra.push({ a: tu[i - 3].a, b: w.b, loai: 'lap', chu: [tu[i - 3], tu[i - 2], tu[i - 1], w].map((x) => x.w.trim()).join(' ') });
    }
    if (typeof w.p === 'number' && w.p < 0.3 && k.length > 1) ra.push({ a: w.a, b: w.b, loai: 'noi-hong', chu: w.w.trim() });
    if (i > 0) {
      const khe = w.a - tu[i - 1].b;
      const cungCau = cauRanh.some((c) => tu[i - 1].a >= c.a - 0.15 && w.b <= c.b + 0.15);
      if (khe >= 0.8 && cungCau) ra.push({ a: tu[i - 1].b, b: w.a, loai: 'ngung', chu: `${tron(khe, 1)} s` });
    }
  }
  return ra.map((x) => ({ ...x, a: tron(x.a), b: tron(x.b) }));
}

/** Phân tích lời: câu + tốc độ + âm lượng + cao độ + từ nhấn; `db` / `f0` theo khung `khung` giây. */
export function phanTichLoi(
  tu: Array<TuNoi & { p?: number }>, cau: Array<{ a: number; b: number; chu: string }> | null, db: Float32Array, f0: Array<number | null>, khung: number,
  meta: { nguon: LoiHieu['nguon']; ngonNgu: string | null; ghiChu?: string[] },
): LoiHieu {
  const ghiChu = [...(meta.ghiChu ?? []), 'Chưa có tách người nói (diarization) — không có model cục bộ miễn phí phù hợp; nguoiNoi = null.'];
  if (!tu.length && !cau?.length) return { co: false, nguon: null, ngonNgu: null, soTu: 0, tocDoTB: null, cau: [], ngap: [], nguoiNoi: null, ghiChu };
  const ds = chiaCau(tu, cau);
  const khungCua = (a: number, b: number) => { const ra: number[] = []; for (let k = Math.max(0, Math.floor(a / khung)); k < Math.min(db.length, Math.ceil(b / khung)); k += 1) ra.push(k); return ra; };
  const cauRa: CauHieu[] = ds.map((c) => {
    const ks = khungCua(c.a, c.b);
    const dbs = ks.map((k) => db[k]);
    const nguongC = Math.max(...dbs, -99) - 25;
    const to = dbs.filter((x) => x > nguongC);
    const dB = to.length ? to.reduce((a, b) => a + b, 0) / to.length : -99;
    const fs = ks.map((k) => f0[k]).filter((x): x is number => typeof x === 'number');
    const caoDo = fs.length >= 3 ? trungVi(fs) : null;
    // Từ nhấn: dB trung bình của từ ≥ câu + 4 dB, hoặc cao độ ≥ 1,2 × trung vị câu; ≤ 2 từ, từ có nghĩa (≥ 2 ký tự).
    const nhan = c.tu.map((w) => {
      const kw = khungCua(w.a, w.b);
      const d = kw.length ? kw.reduce((s, k) => s + db[k], 0) / kw.length : -99;
      const fw = kw.map((k) => f0[k]).filter((x): x is number => typeof x === 'number');
      const cao = fw.length && caoDo ? trungVi(fw) / caoDo : 1;
      return { w: w.w.trim(), diem: (d - dB) / 4 + (cao - 1) / 0.2 };
    }).filter((x) => x.diem >= 1 && chuanTu(x.w).length >= 2 && !laTuDem(x.w)).sort((x, y) => y.diem - x.diem).slice(0, 2).map((x) => x.w.replace(/[,.!?…]+$/, ''));
    const soTu = c.tu.length || c.chu.split(/\s+/).filter(Boolean).length;
    return { a: tron(c.a), b: tron(c.b), chu: c.chu.trim(), tocDo: tron(soTu / Math.max(0.3, c.b - c.a), 1), dB: tron(dB, 1), caoDo: caoDo === null ? null : tron(caoDo, 0), nhan };
  });
  const giayNoi = cauRa.reduce((s, c) => s + (c.b - c.a), 0);
  const soTu = tu.length || cauRa.reduce((s, c) => s + c.chu.split(/\s+/).filter(Boolean).length, 0);
  return {
    co: true, nguon: meta.nguon, ngonNgu: meta.ngonNgu, soTu, tocDoTB: giayNoi > 0 ? tron(soTu / giayNoi, 1) : null,
    cau: cauRa, ngap: tu.length ? timNgap(tu, ds) : [], nguoiNoi: null,
    ghiChu: tu.length ? ghiChu : [...ghiChu, 'Chỉ có phụ đề câu (.srt), không có mốc từng từ ⇒ không đo được ngập ngừng / từ nhấn.'],
  };
}

// ── Highlight ─────────────────────────────────────────────────────────────────

const TU_KHOA = /(quan trọng|bí mật|sai lầm|đừng|tuyệt|cực kỳ|nhất|mẹo|lưu ý|chú ý|kinh nghiệm|thật ra|hoá ra|hóa ra|bất ngờ|miễn phí|nhanh hơn|secret|mistake|never|always|best|worst|important|tip|trick|free|wow)/iu;

/**
 * Điểm highlight DỰ ĐOÁN (heuristic, có giải thích): cao trào âm lượng (z-score dB câu), giọng lên cao, từ khoá gây chú
 * ý / con số / câu hỏi, cười, đổi cảnh dày quanh câu, chuyển động mạnh. Không có lời ⇒ dựa trên đỉnh âm lượng + cảnh.
 */
export function duDoanHighlight(loi: LoiHieu, canh: CanhHieu[], am: AmHieu, toiDa = 5): HighlightHieu[] {
  const cat = canh.slice(1).map((c) => c.a);
  const ung: HighlightHieu[] = [];
  if (loi.cau.length) {
    const dbs = loi.cau.map((c) => c.dB).filter((x) => x > -90);
    const tb = dbs.reduce((a, b) => a + b, 0) / Math.max(1, dbs.length);
    const lc = Math.sqrt(dbs.reduce((s, x) => s + (x - tb) ** 2, 0) / Math.max(1, dbs.length)) || 1;
    const caoTV = trungVi(loi.cau.map((c) => c.caoDo).filter((x): x is number => typeof x === 'number'));
    for (const c of loi.cau) {
      if (c.b - c.a < 1) continue;
      let diem = 0;
      const ly: string[] = [];
      const z = (c.dB - tb) / lc;
      if (z >= 0.8) { diem += Math.min(2, z); ly.push(`to hơn trung bình ${tron(c.dB - tb, 1)} dB`); }
      if (c.caoDo && Number.isFinite(caoTV) && c.caoDo >= caoTV * 1.15) { diem += 1; ly.push('giọng lên cao'); }
      if (TU_KHOA.test(c.chu)) { diem += 1; ly.push(`từ khoá "${TU_KHOA.exec(c.chu)![0]}"`); }
      if (/\d/.test(c.chu)) { diem += 0.5; ly.push('có con số'); }
      if (/\?\s*$/.test(c.chu)) { diem += 0.5; ly.push('câu hỏi'); }
      if (am.cuoi.some((t) => t >= c.a && t < c.b) || LAU.test(c.chu)) { diem += 1.5; ly.push('có tiếng cười'); }
      if (c.nhan.length) { diem += 0.3; ly.push(`nhấn "${c.nhan[0]}"`); }
      const soCat = cat.filter((t) => t >= c.a - 3 && t <= c.b + 3).length;
      if (soCat >= 2) { diem += 1; ly.push(`đổi cảnh dày (${soCat} lần quanh câu)`); }
      if (canh.some((k) => k.mucCD === 'manh' && Math.min(k.b, c.b) > Math.max(k.a, c.a))) { diem += 0.5; ly.push('chuyển động mạnh'); }
      if (diem > 0) ung.push({ a: c.a, b: c.b, diem: tron(diem, 1), ly, chu: c.chu.slice(0, 120) });
    }
  } else {
    for (const t of am.dinh) {
      const ly = ['cao trào âm lượng'];
      let diem = 1.5;
      const soCat = cat.filter((x) => Math.abs(x - t) <= 3).length;
      if (soCat >= 2) { diem += 1; ly.push(`đổi cảnh dày (${soCat})`); }
      ung.push({ a: tron(Math.max(0, t - 1.5)), b: tron(t + 2.5), diem, ly });
    }
    for (const k of canh) if (k.mucCD === 'manh' && k.b - k.a >= 1.5) ung.push({ a: k.a, b: Math.min(k.b, k.a + 5), diem: 1, ly: ['chuyển động mạnh'] });
  }
  const ra: HighlightHieu[] = [];
  for (const h of ung.sort((x, y) => y.diem - x.diem)) {
    if (ra.length >= toiDa) break;
    if (ra.every((x) => Math.min(x.b, h.b) <= Math.max(x.a, h.a))) ra.push(h);
  }
  return ra.sort((x, y) => x.a - y.a);
}

// ── Tóm tắt cho AI (ít token) ─────────────────────────────────────────────────

export type MucDoHieu = 'tom-tat' | 'canh' | 'loi' | 'am-thanh' | 'day-du';
export const MUC_DO_HIEU: readonly MucDoHieu[] = ['tom-tat', 'canh', 'loi', 'am-thanh', 'day-du'];

export const mmss = (t: number): string => { const s = Math.max(0, Math.round(t)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const CD: Record<MucChuyenDong, string> = { tinh: 'tĩnh', nhe: 'chuyển động nhẹ', manh: 'chuyển động mạnh' };
const CO_MAT = { can: 'cận mặt', trung: 'trung cảnh', xa: 'toàn cảnh' } as const;

/** Một dòng mô tả cảnh: "cảnh 12 (0:41–0:47): 1 người, cận mặt, chữ trên màn hình 'docker compose up', chuyển động mạnh". */
export function dongCanh(c: CanhHieu, chiTiet = false): string {
  const p: string[] = [];
  p.push(c.nguoi ? `${c.nguoi} người` : 'không thấy người');
  if (c.coMat) p.push(CO_MAT[c.coMat]);
  if (c.dongVat) p.push(`${c.dongVat} động vật`);
  if (c.chu.length) p.push(`chữ trên màn hình ${c.chu.slice(0, chiTiet ? 8 : 2).map((x) => `'${x.slice(0, chiTiet ? 80 : 40)}'`).join(', ')}${!chiTiet && c.chu.length > 2 ? ` (+${c.chu.length - 2})` : ''}`);
  if (c.nhan.length) p.push(`nhãn ${c.nhan.slice(0, chiTiet ? 4 : 2).join('/')}`);
  p.push(CD[c.mucCD]);
  if (chiTiet && c.noiBat) p.push(`nổi bật [${c.noiBat.join(' ')}]`);
  return `cảnh ${c.i} (${mmss(c.a)}–${mmss(c.b)}): ${p.join(', ')}`;
}

const giao = (a: number, b: number, tu: number, den: number) => Math.min(b, den) > Math.max(a, tu) || (a >= tu && a <= den);

/** Câu trả lời của `hieu_video` theo mức chi tiết, lọc theo khoảng [tu, den] giây nguồn. Trần ký tự để giữ ít token. */
export function tomTatHieu(cm: ChiMucVideo, mucDo: MucDoHieu = 'tom-tat', tu = 0, den = Infinity, tranKyTu = 12_000): string {
  const L: string[] = [];
  const loc = <T extends { a: number; b: number }>(ds: T[]) => ds.filter((x) => giao(x.a, x.b, tu, den));
  const coLoc = tu > 0 || den < cm.thoiLuong;
  const canh = loc(cm.canh);
  const cau = loc(cm.loi.cau);
  const ngap = loc(cm.loi.ngap);
  const hl = loc(cm.highlight);
  const dauDong = () => {
    L.push(`Video ${mmss(cm.thoiLuong)} (${tron(cm.thoiLuong, 1)} s)${cm.rong ? `, ${cm.rong}×${cm.cao}` : ''}${coLoc ? ` — chỉ khoảng ${mmss(tu)}–${mmss(Math.min(den, cm.thoiLuong))}` : ''}. Mọi mốc là GIÂY NGUỒN.`);
    const l = cm.loi;
    L.push(l.co
      ? `Lời: ${l.cau.length} câu, ${l.soTu} từ${l.ngonNgu ? ` (${l.ngonNgu})` : ''}, ${l.tocDoTB ?? '?'} từ/s; ngập ngừng ${l.ngap.length} chỗ (${(['tu-dem', 'lap', 'ngung', 'noi-hong'] as const).map((k) => `${k} ${l.ngap.filter((x) => x.loai === k).length}`).join(', ')}). Người nói: chưa tách được.`
      : `Lời: chưa có (${l.ghiChu.find((x) => /Whisper|phụ đề/.test(x)) ?? 'chưa chép lời'}).`);
    const a = cm.am;
    L.push(`Âm: TB ${a.dBTB} dBFS, sàn ồn ${a.onNen} dBFS${a.onNen > -50 ? ' (nền không im: nhạc hoặc ồn)' : ''}; nhạc/tiếng đều ${a.giayNhac} s; nền dưới giọng: ${a.nenDuoiGiong === null ? 'không rõ' : a.nenDuoiGiong ? 'có' : 'không'}; ${a.lang.length} khoảng lặng ≥ 0,6 s${a.bpm ? `; nhịp ~${a.bpm} BPM (${a.soNhip} nhịp)` : ''}.`);
    L.push(`Cảnh: ${cm.canh.length} cảnh (đổi cảnh ffmpeg + Apple Vision trên máy).${cm.luoi ? ` Contact sheet: gọi lại với anh: true (${cm.luoi.o.length} ô có timecode).` : ''}`);
  };
  const phanCanh = (chiTiet: boolean, toiDa: number) => {
    const ds = canh.length > toiDa ? canh.filter((_, i) => i % Math.ceil(canh.length / toiDa) === 0) : canh;
    for (const c of ds) L.push(dongCanh(c, chiTiet));
    if (ds.length < canh.length) L.push(`… (${canh.length - ds.length} cảnh khác — gọi mucDo "canh" kèm tu/den để xem đủ)`);
  };
  const phanHl = () => {
    if (!hl.length) return;
    L.push('Highlight dự đoán (heuristic, KHÔNG phải đo người xem):');
    for (const h of hl) L.push(`- ${mmss(h.a)}–${mmss(h.b)} [${h.a}–${h.b}] điểm ${h.diem}: ${h.ly.join('; ')}${h.chu ? ` — "${h.chu.slice(0, 80)}"` : ''}`);
  };
  const phanLoi = (toiDa: number) => {
    const ds = cau.slice(0, toiDa);
    for (const c of ds) L.push(`[${c.a}–${c.b}] ${c.chu} {${c.tocDo} từ/s, ${c.dB} dB${c.caoDo ? `, ${c.caoDo} Hz` : ''}${c.nhan.length ? `, nhấn: ${c.nhan.join(', ')}` : ''}}`);
    if (cau.length > ds.length) L.push(`… (${cau.length - ds.length} câu nữa — thu hẹp tu/den)`);
    if (ngap.length) L.push(`Ngập ngừng: ${ngap.slice(0, 40).map((x) => `${x.loai} ${x.a}–${x.b} "${x.chu}"`).join(' · ')}${ngap.length > 40 ? ` … (+${ngap.length - 40})` : ''}`);
  };
  const phanAm = () => {
    const a = cm.am;
    const vung = loc(a.vung);
    L.push(`Vùng âm: ${vung.slice(0, 40).map((v) => `${v.loai === 'noi' ? 'giọng' : 'nhạc/đều'} ${v.a}–${v.b}`).join(' · ') || 'không có'}`);
    const lang = a.lang.filter(([x, y]) => giao(x, y, tu, den));
    L.push(`Lặng: ${lang.slice(0, 40).map(([x, y]) => `${x}–${y}`).join(' · ') || 'không có'}`);
    L.push(`Đỉnh âm lượng (giây): ${a.dinh.join(', ') || 'không có'}; cười: ${a.cuoi.join(', ') || 'không thấy'}.`);
  };
  dauDong();
  if (mucDo === 'tom-tat') { phanCanh(false, 12); phanHl(); }
  else if (mucDo === 'canh') phanCanh(true, 80);
  else if (mucDo === 'loi') phanLoi(120);
  else if (mucDo === 'am-thanh') phanAm();
  else { phanCanh(true, 60); phanLoi(150); phanAm(); phanHl(); }
  let s = L.join('\n');
  if (s.length > tranKyTu) s = `${s.slice(0, tranKyTu)}\n… (cắt bớt — thu hẹp tu/den)`;
  return s;
}
