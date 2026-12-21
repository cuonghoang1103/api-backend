/**
 * I3 — "LÀM SẠCH TIẾNG THU" (mic laptop / mic rời trong phòng thường: ồn quạt, điều hoà, vang phòng).
 *
 * Phần THUẦN, có test: cấu hình, chuẩn hoá, DỰNG CHUỖI LỌC ffmpeg (một chuỗi tuyến tính — bản nghe thử A/B ở main và bản
 * xuất `lenhXuat.ts` dùng ĐÚNG chuỗi này ⇒ xuất = cái đã nghe), đọc hồ sơ ồn afftdn, ước lượng RT60, đề xuất mức theo phép đo.
 *
 * Các bước (đều ở 48 kHz, theo thứ tự):
 *  1. Khử ồn   — `afftdn` với HỒ SƠ ỒN HỌC từ đoạn im (nt=custom, bn = 15 dải do chính afftdn đo khi `sn start/stop`).
 *                Không có đoạn im (tệp im tuyệt đối / chưa đo) ⇒ afftdn bám ồn (tn=1) với sàn ồn đo được.
 *  2. Khử vang — GẦN ĐÚNG. ffmpeg không có bộ khử vang thật. Dùng CỔNG PHỔ (afftfilt, từng ô tần số × thời gian): ô yếu hơn
 *                ngưỡng bị hạ theo luật mũ, có sàn. Đuôi vang nằm ở các ô yếu ngay sau âm tiết ⇒ bị cắt; vang CHỒNG lên tiếng
 *                (cùng ô với tiếng to) thì không tách được. Đo trên tiếng giả lập RT60 0,8 s: RT60 ước lượng 0,85 → 0,58 s
 *                (mức vừa), đuôi vang ở chỗ ngắt câu −9…−12 dB; tiếng nói không đổi mức (xem lamSachThu.test.ts + báo cáo I3).
 *  3. Cổng thở — `agate` nhẹ (hạ tối đa 6/10/14 dB) dưới mức lời − 32/28/24 dB: tiếng thở, tiếng chép miệng nhỏ đi.
 *  4. EQ giọng — preset: giảng bài · giọng nam · giọng nữ · mic laptop.
 *  5. Nén + đều — `acompressor` (ngưỡng theo mức lời đo được) + `speechnorm` (cân từng câu to nhỏ).
 * Chuẩn −14 LUFS + chặn đỉnh vẫn ở cấp dự án (lenhXuat), sau trộn nhạc — không lặp lại ở đây.
 *
 * Ngưỡng (cổng phổ, cổng thở, máy nén) tính TƯƠNG ĐỐI theo `mucLoi` = độ to (LUFS, mono) của tiếng gốc lúc đo, nên lưu kèm
 * cấu hình: nghe thử và bản xuất cùng ngưỡng tuyệt đối.
 */

export type MucLs = 'nhe' | 'vua' | 'manh';
export type PresetEq = 'giang-bai' | 'nam' | 'nu' | 'mic-laptop';
export const MUC_LS: MucLs[] = ['nhe', 'vua', 'manh'];
export const PRESET_EQ: PresetEq[] = ['giang-bai', 'nam', 'nu', 'mic-laptop'];
export const TEN_MUC: Record<MucLs, string> = { nhe: 'Nhẹ', vua: 'Vừa', manh: 'Mạnh' };
export const TEN_PRESET: Record<PresetEq, string> = { 'giang-bai': 'Giọng giảng bài', nam: 'Giọng nam', nu: 'Giọng nữ', 'mic-laptop': 'Mic laptop' };

export interface BuocLs { bat: boolean; muc: MucLs }

export interface LamSachThu {
  /** Công tắc chung: tắt ⇒ bản xuất đi đường cũ (khuNhieu / lamRoGiong của dự án). */
  bat: boolean;
  khuOn: BuocLs;
  khuVang: BuocLs;
  tho: BuocLs;
  eq: { bat: boolean; preset: PresetEq };
  nen: BuocLs;
  /** Hồ sơ ồn 15 dải (dB, định dạng `bn` của afftdn) học từ đoạn im; thiếu ⇒ afftdn tự bám ồn. */
  hoSo?: number[];
  /** Sàn ồn đo được (dBFS) — dùng khi không có hồ sơ. */
  nenDb?: number;
  /** Độ to tiếng gốc (LUFS, mono) lúc đo — gốc của mọi ngưỡng tương đối. */
  mucLoi?: number;
}

export const LS_MAC_DINH: LamSachThu = {
  bat: false,
  khuOn: { bat: true, muc: 'vua' },
  khuVang: { bat: false, muc: 'vua' },
  tho: { bat: false, muc: 'nhe' },
  eq: { bat: true, preset: 'giang-bai' },
  nen: { bat: true, muc: 'vua' },
};

/** Độ to tham chiếu khi chưa đo (giọng thu mic laptop thường quanh −23…−20 LUFS). */
export const MUC_LOI_MAC_DINH = -23;
/** Độ trễ afftdn (mẫu ở 48 kHz) — đo được, cùng số với lenhXuat.TRE_KHU_NHIEU. */
export const TRE_AFFTDN = 1200;

const laMuc = (x: unknown): x is MucLs => x === 'nhe' || x === 'vua' || x === 'manh';
const so = (x: unknown, lo: number, hi: number): number | undefined => (typeof x === 'number' && Number.isFinite(x) ? Math.max(lo, Math.min(hi, x)) : undefined);

function buoc(x: unknown, md: BuocLs): BuocLs {
  if (typeof x === 'boolean') return { ...md, bat: x };
  if (laMuc(x)) return { bat: true, muc: x };
  if (typeof x !== 'object' || x === null) return { ...md };
  const o = x as Record<string, unknown>;
  return { bat: typeof o.bat === 'boolean' ? o.bat : md.bat, muc: laMuc(o.muc) ? o.muc : md.muc };
}

/** Chuẩn hoá dữ liệu bất kỳ (renderer / AI / tệp dự án) ⇒ cấu hình hợp lệ; không phải object ⇒ undefined. */
export function chuanHoaLamSach(x: unknown, nen: LamSachThu = LS_MAC_DINH): LamSachThu | undefined {
  if (typeof x !== 'object' || x === null || Array.isArray(x)) return undefined;
  const o = x as Record<string, unknown>;
  const eqO = o.eq;
  let eq = { ...nen.eq };
  if (typeof eqO === 'boolean') eq = { ...eq, bat: eqO };
  else if (typeof eqO === 'string' && (PRESET_EQ as string[]).includes(eqO)) eq = { bat: true, preset: eqO as PresetEq };
  else if (typeof eqO === 'object' && eqO !== null) {
    const e = eqO as Record<string, unknown>;
    eq = { bat: typeof e.bat === 'boolean' ? e.bat : eq.bat, preset: typeof e.preset === 'string' && (PRESET_EQ as string[]).includes(e.preset) ? e.preset as PresetEq : eq.preset };
  }
  const hoSoTho = o.hoSo === null ? undefined : (o.hoSo ?? nen.hoSo);
  const hoSo = Array.isArray(hoSoTho) && hoSoTho.length === 15 && hoSoTho.every((v) => typeof v === 'number' && Number.isFinite(v))
    ? (hoSoTho as number[]).map((v) => Math.round(Math.max(-60, Math.min(60, v)) * 100) / 100) : undefined;
  const nenDb = o.nenDb === null ? undefined : so(o.nenDb ?? nen.nenDb, -120, 0);
  const mucLoi = o.mucLoi === null ? undefined : so(o.mucLoi ?? nen.mucLoi, -70, 0);
  return {
    bat: typeof o.bat === 'boolean' ? o.bat : nen.bat,
    khuOn: buoc(o.khuOn, nen.khuOn),
    khuVang: buoc(o.khuVang, nen.khuVang),
    tho: buoc(o.tho, nen.tho),
    eq,
    nen: buoc(o.nen, nen.nen),
    ...(hoSo ? { hoSo } : {}),
    ...(nenDb !== undefined ? { nenDb: Math.round(nenDb * 10) / 10 } : {}),
    ...(mucLoi !== undefined ? { mucLoi: Math.round(mucLoi * 10) / 10 } : {}),
  };
}

/** Có bước nào thật sự chạy không (công tắc chung + ít nhất một bước). */
export const coLamSach = (c: LamSachThu | undefined | null): c is LamSachThu =>
  !!c && c.bat && (c.khuOn.bat || c.khuVang.bat || c.tho.bat || c.eq.bat || c.nen.bat);

const lin = (db: number) => Math.round(10 ** (db / 20) * 1e6) / 1e6;
const f2 = (x: number) => String(Math.round(x * 100) / 100);

/** Mức khử ồn ⇒ nr (dB) của afftdn. Đo: hồ sơ học, nr 12 → nền −10,7 dB; 20 → −12,7; 30 → −13,3 (bão hoà). */
export const NR_KHU_ON: Record<MucLs, number> = { nhe: 10, vua: 18, manh: 28 };
/** Cổng phổ khử vang: ngưỡng ô (biên độ FFT, hiệu chỉnh ở mức lời −22 LUFS), mũ, sàn, cỡ cửa sổ. */
export const CONG_PHO: Record<MucLs, { t: number; k: number; san: number; w: number }> = {
  nhe: { t: 0.2, k: 0.5, san: 0.3, w: 1024 },
  vua: { t: 0.3, k: 0.5, san: 0.15, w: 2048 },
  manh: { t: 0.5, k: 1, san: 0.1, w: 2048 },
};
const THO: Record<MucLs, { duoi: number; ha: number }> = { nhe: { duoi: 32, ha: 6 }, vua: { duoi: 28, ha: 10 }, manh: { duoi: 24, ha: 14 } };
const NEN: Record<MucLs, { lech: number; tiLe: number; e: number }> = {
  nhe: { lech: 2, tiLe: 2, e: 2 },
  vua: { lech: -2, tiLe: 3, e: 3 },
  manh: { lech: -6, tiLe: 4, e: 5 },
};
export const EQ: Record<PresetEq, string> = {
  // Giảng bài: lọc ù, bớt đục 250 Hz, nâng dải hiện diện 3,2 kHz (rõ chữ), chút "không khí" 10 kHz.
  'giang-bai': 'highpass=f=80,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3200:t=q:w=1.2:g=3,equalizer=f=10000:t=q:w=0.8:g=1.5',
  // Nam: giữ ấm 120 Hz, bớt "hộp" 350 Hz, nâng 3,5 kHz.
  nam: 'highpass=f=70,equalizer=f=120:t=q:w=1:g=1.5,equalizer=f=350:t=q:w=1.2:g=-2.5,equalizer=f=3500:t=q:w=1:g=2.5,equalizer=f=9000:t=q:w=1:g=1',
  // Nữ: lọc thấp hơn 100 Hz, nâng 5 kHz, hạ nhẹ 8 kHz (xì).
  nu: 'highpass=f=100,equalizer=f=250:t=q:w=1:g=-1.5,equalizer=f=5000:t=q:w=1:g=2,equalizer=f=8000:t=q:w=2:g=-1.5',
  // Mic laptop: cắt ù/quạt dưới 120 Hz, bù chút thân 180 Hz, cắt tiếng "hộp" 450 Hz mạnh, nâng 3 kHz, hạ chói 7 kHz.
  'mic-laptop': 'highpass=f=120,equalizer=f=180:t=q:w=1:g=2,equalizer=f=450:t=q:w=1.4:g=-4,equalizer=f=3000:t=q:w=1:g=3,equalizer=f=7000:t=q:w=1.5:g=-2',
};

/**
 * CHUỖI LỌC tuyến tính (một vào một ra, 48 kHz) cho cấu hình `c`; `tong` = độ dài luồng (giây) để đệm lại phần xén bù trễ.
 * Không bước nào bật ⇒ null. Dùng: `[vào]${chuoi}[ra]` (bản xuất) hoặc `-af` (nghe thử).
 */
export function chuoiLamSach(c: LamSachThu, tong: number): string | null {
  if (!coLamSach(c)) return null;
  const L = c.mucLoi ?? MUC_LOI_MAC_DINH;
  const f: string[] = [];
  let xen = false;
  if (c.khuOn.bat) {
    const nr = NR_KHU_ON[c.khuOn.muc];
    // Hồ sơ `bn` của afftdn là HÌNH phổ tương đối quanh sàn `nf` (mặc định −50 dBFS), không phải mức tuyệt đối: thiếu `nf` thì
    // ồn to hơn −50 gần như không bị gỡ (đo 21/12: hồng SNR 10 dB, nền −30 ⇒ chỉ −2 dB với mọi nr 18/28; thêm nf = sàn đo ⇒ −9 dB).
    const nfHoSo = c.nenDb !== undefined && Number.isFinite(c.nenDb) ? `:nf=${f2(Math.max(-80, Math.min(-20, c.nenDb)))}` : '';
    const dn = c.hoSo?.length === 15
      ? `afftdn=nt=c:bn=${c.hoSo.map(f2).join('|')}:nr=${nr}:rf=-80${nfHoSo}`
      : `afftdn=nr=${nr}:nf=${f2(Math.max(-80, Math.min(-20, (c.nenDb ?? -50) + 3)))}:tn=1`;
    // Lọc ầm dưới 60 Hz trước: ồn quạt/điều hoà dồn ở dải thấp, afftdn không gỡ được phần dưới dải đầu (~80 Hz).
    f.push('highpass=f=60', dn, `atrim=start_sample=${TRE_AFFTDN}`, 'asetpts=PTS-STARTPTS');
    xen = true;
  }
  if (c.khuVang.bat) {
    const p = CONG_PHO[c.khuVang.muc];
    const T = String(Number((p.t * 10 ** ((L + 22) / 20)).toPrecision(4)));
    const g = `max(${p.san}\\,min(1\\,pow(hypot(re\\,im)/${T}\\,${p.k})))`;
    // afftfilt trả tiếng trễ đúng w·overlap mẫu (đo: 768 với w 1024) ⇒ xén bù.
    f.push(`afftfilt=win_size=${p.w}:overlap=0.75:real='re*${g}':imag='im*${g}'`, `atrim=start_sample=${(p.w * 3) / 4}`, 'asetpts=PTS-STARTPTS');
    xen = true;
  }
  if (c.tho.bat) {
    const p = THO[c.tho.muc];
    f.push(`agate=threshold=${lin(L - p.duoi)}:ratio=2:range=${lin(-p.ha)}:attack=3:release=150:knee=2:detection=rms`);
  }
  if (c.eq.bat) f.push(EQ[c.eq.preset]);
  if (c.nen.bat) {
    const p = NEN[c.nen.muc];
    f.push(`acompressor=threshold=${lin(L + p.lech)}:ratio=${p.tiLe}:attack=5:release=120:knee=2.5:makeup=1`);
    // KHÔNG đặt t/c: speechnorm nén mọi nửa chu kỳ dưới t ⇒ sau cổng phổ (nhiều nửa chu kỳ nhỏ) cả bài tụt 7 dB (đo 15/12).
    f.push(`speechnorm=p=0.5:e=${p.e}:r=0.0005:f=0.001:l=1`);
  }
  if (xen) f.push(`apad=whole_dur=${f2(Math.max(0.01, tong))}`);
  return f.length ? f.join(',') : null;
}

/** Đọc hồ sơ ồn afftdn in ra (log mức verbose) sau `sn stop`: `bn=17.98 14.94 …` (15 số). */
export function docHoSoOn(stderr: string): number[] | null {
  const ds = [...stderr.matchAll(/bn=((?:-?[\d.]+[ |]*){15})/g)];
  const m = ds[ds.length - 1];
  if (!m) return null;
  const v = m[1].trim().split(/[ |]+/).map(Number);
  return v.length === 15 && v.every(Number.isFinite) ? v.map((x) => Math.round(x * 100) / 100) : null;
}

/** Bao năng lượng (dB) từng khung `hop` giây, cửa sổ `win` giây. */
export function baoDb(x: Float32Array, sr: number, hop = 0.01, win = 0.02): number[] {
  const H = Math.max(1, Math.round(hop * sr));
  const W = Math.max(1, Math.round(win * sr));
  const o: number[] = [];
  for (let i = 0; i + W <= x.length; i += H) {
    let s = 0;
    for (let j = i; j < i + W; j += 1) s += x[j] * x[j];
    o.push(10 * Math.log10(s / W + 1e-12));
  }
  return o;
}

const phanVi = (a: number[], p: number): number => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : -120; };

/**
 * RT60 ƯỚC LƯỢNG (thô) từ bao năng lượng của tiếng nói: tìm các đoạn tắt dần tự do sau đỉnh (giảm ≥ 20 dB, ≥ 120 ms, không
 * nảy lên quá 1 dB), khớp đường thẳng ở phần −5…−35 dB dưới đỉnh (còn trên sàn ồn 8 dB), R² > 0,8 ⇒ −60/độ dốc. Trả trung vị.
 * Tiếng khô (không vang) cũng có độ tắt tự nhiên của âm tiết ⇒ số nền ~0,3–0,4 s; > 0,6 s là phòng vang rõ. Đo trên tiếng giả
 * lập: khô 0,35 · RT60 thật 0,8 s ⇒ 0,85.
 */
export function uocLuongRt60(e: number[], hop = 0.01): number | null {
  if (e.length < 50) return null;
  const nen = phanVi(e, 0.1);
  const dinh = phanVi(e, 0.95);
  const ra: number[] = [];
  for (let i = 1; i < e.length - 20; i += 1) {
    if (e[i] < dinh - 12 || e[i] < e[i - 1] || e[i] < e[i + 1]) continue;
    let j = i;
    let min = e[i];
    while (j + 1 < e.length && e[j + 1] <= min + 1 && e[j + 1] > nen + 6) { j += 1; min = Math.min(min, e[j]); }
    if (e[i] - min < 20 || (j - i) * hop < 0.12) continue;
    const pts: Array<[number, number]> = [];
    for (let k = i; k <= j; k += 1) { const d = e[i] - e[k]; if (d >= 5 && d <= Math.min(35, e[i] - nen - 8)) pts.push([(k - i) * hop, e[k]]); }
    if (pts.length < 6) continue;
    const n = pts.length;
    const mx = pts.reduce((a, p) => a + p[0], 0) / n;
    const my = pts.reduce((a, p) => a + p[1], 0) / n;
    let sxy = 0; let sxx = 0; let syy = 0;
    for (const [x, y] of pts) { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; }
    const k = sxy / sxx;
    if (k < 0 && sxx > 0 && syy > 0 && (sxy * sxy) / (sxx * syy) > 0.8) ra.push(-60 / k);
    i = j;
  }
  if (!ra.length) return null;
  ra.sort((a, b) => a - b);
  return Math.round(ra[Math.floor(ra.length / 2)] * 100) / 100;
}

/**
 * Đoạn "im có ồn" dài nhất (để học hồ sơ ồn): các khung ≤ phân vị 10 % + 3 dB và KHÔNG im tuyệt đối (> −90 dB), cho phép hở
 * một khung; cắt còn tối đa `toiDa` giây. Ngắn hơn `toiThieu` ⇒ null.
 */
export function timDoanIm(e: number[], hop: number, toiThieu = 0.4, toiDa = 2): { a: number; b: number; nenDb: number } | null {
  const song = e.filter((v) => v > -90);
  if (song.length < 10) return null;
  const nguong = phanVi(song, 0.1) + 3;
  let tot: { i: number; j: number } | null = null;
  let i = -1;
  let ho = 0;
  for (let k = 0; k <= e.length; k += 1) {
    const ok = k < e.length && e[k] > -90 && e[k] <= nguong;
    if (ok) { if (i < 0) i = k; ho = 0; continue; }
    if (i >= 0 && k < e.length && ho === 0 && e[k] > -90) { ho = 1; continue; }
    if (i >= 0) {
      const j = k - ho;
      if (!tot || j - i > tot.j - tot.i) tot = { i, j };
      i = -1; ho = 0;
    }
  }
  if (!tot || (tot.j - tot.i) * hop < toiThieu) return null;
  const n = Math.min(tot.j - tot.i, Math.round(toiDa / hop));
  // Lấy phần giữa (bỏ mép sát tiếng nói).
  const dau = tot.i + Math.floor((tot.j - tot.i - n) / 2);
  const p = 10 * Math.log10(e.slice(dau, dau + n).reduce((s, v) => s + 10 ** (v / 10), 0) / n);
  return { a: Math.round(dau * hop * 1000) / 1000, b: Math.round((dau + n) * hop * 1000) / 1000, nenDb: Math.round(p * 10) / 10 };
}

/** Mức trung bình năng lượng (dBFS, 1 chữ số lẻ) của các khung `e` (bước `hop` giây) trong [a, b) — đoạn rỗng ⇒ null. */
export function mucTrongDoan(e: number[], hop: number, a: number, b: number): number | null {
  const i0 = Math.max(0, Math.round(a / hop));
  const i1 = Math.min(e.length, Math.max(i0 + 1, Math.round(b / hop)));
  if (i1 <= i0) return null;
  let s = 0;
  for (let i = i0; i < i1; i += 1) s += 10 ** (e[i] / 10);
  return Math.round(10 * Math.log10(s / (i1 - i0)) * 10) / 10;
}

/** Cách chọn đoạn đo nền của nghe thử A/B. */
export type NguonDoanNen = 'do' | 'tim' | 'yen-nhat';

/**
 * Đoạn đo nền CHUNG cho A và B của nghe thử (giây tính từ đầu đoạn nghe thử): (1) đoạn im của bước Dò nếu nằm trong đoạn
 * ≥ 0,3 s; (2) không thì đoạn im có ồn tìm trên bản GỐC (`timDoanIm`); (3) không có nữa thì 0,5 s yên nhất của bản gốc.
 * Lý do (AB10PV2112): phân vị 10 % của mọi khung ở mỗi bản nhảy giữa im tuyệt đối và đuôi lời — đo thật trên nguồn sạch, A
 * −74,2 → B −58,3 dBFS ("nền tăng 16 dB") trong khi khoảng lặng thật yên hơn (−94 → −104).
 */
export function doanDoNenAB(eGoc: number[], hop: number, tu: number, dai: number, doanDo?: { a: number; b: number } | null): { a: number; b: number; nguon: NguonDoanNen } | null {
  const r3 = (x: number) => Math.round(x * 1000) / 1000;
  if (doanDo && Number.isFinite(doanDo.a) && Number.isFinite(doanDo.b)) {
    const a = Math.max(0, doanDo.a - tu);
    const b = Math.min(dai, eGoc.length * hop, doanDo.b - tu);
    if (b - a >= 0.3 - 1e-6) return { a: r3(a), b: r3(b), nguon: 'do' };
  }
  const im = timDoanIm(eGoc, hop);
  if (im) return { a: im.a, b: im.b, nguon: 'tim' };
  const n = Math.max(1, Math.round(0.5 / hop));
  if (eGoc.length < n) return null;
  const p = eGoc.map((v) => 10 ** (v / 10));
  let s = 0;
  for (let i = 0; i < n; i += 1) s += p[i];
  let tot = s; let iTot = 0;
  for (let i = n; i < p.length; i += 1) { s += p[i] - p[i - n]; if (s < tot) { tot = s; iTot = i - n + 1; } }
  return { a: r3(iTot * hop), b: r3((iTot + n) * hop), nguon: 'yen-nhat' };
}

/** Kết quả đo tiếng thu. */
export interface DoTieng {
  /** Độ to tích hợp (LUFS, mono). */
  lufs: number | null;
  /** Mức ồn nền (dBFS). Bước Dò: đoạn im có ồn nếu tìm được, không thì phân vị 10 % các khung. Nghe thử A/B: mức trong ĐÚNG
   *  đoạn `doanIm` chung của A và B (`doanDoNenAB`), không dùng phân vị. */
  nenDb: number | null;
  /** Đỉnh mẫu (dBFS). */
  dinhDb: number | null;
  rt60: number | null;
  /** Đoạn im dùng để học ồn / đo nền (giây nguồn). */
  doanIm?: { a: number; b: number } | null;
  /** Nghe thử A/B: đoạn đo nền lấy từ đâu (`doanDoNenAB`). */
  nguonNen?: NguonDoanNen;
  hoSo?: number[] | null;
}

/**
 * Đề xuất mức theo phép đo: tiếng/ồn (lufs − nền) < 25 dB ⇒ khử ồn mạnh, < 35 vừa, < 45 nhẹ, còn lại tắt; RT60 > 0,9 ⇒ khử vang
 * mạnh (mức mạnh làm mỏng tiếng yếu nên chỉ khi rất vang), > 0,55 vừa, > 0,42 nhẹ; EQ giảng bài; nén vừa; cổng thở nhẹ khi đã khử ồn.
 */
export function deXuatLamSach(d: DoTieng): { cauHinh: LamSachThu; lyDo: string[] } {
  const lyDo: string[] = [];
  const c: LamSachThu = JSON.parse(JSON.stringify(LS_MAC_DINH)) as LamSachThu;
  c.bat = true;
  const snr = d.lufs !== null && d.nenDb !== null ? d.lufs - d.nenDb : null;
  if (snr === null) { c.khuOn = { bat: true, muc: 'vua' }; lyDo.push('Chưa đo được ồn nền ⇒ khử ồn vừa.'); }
  else if (snr >= 45) { c.khuOn = { bat: false, muc: 'nhe' }; lyDo.push(`Tiếng sạch (lời cao hơn nền ${snr.toFixed(0)} dB) ⇒ không cần khử ồn.`); }
  else {
    const muc: MucLs = snr < 25 ? 'manh' : snr < 35 ? 'vua' : 'nhe';
    c.khuOn = { bat: true, muc };
    lyDo.push(`Lời cao hơn nền ${snr.toFixed(0)} dB (nền ${d.nenDb!.toFixed(0)} dBFS) ⇒ khử ồn ${TEN_MUC[muc].toLowerCase()}${d.hoSo ? ', dùng hồ sơ ồn học từ đoạn im' : ''}.`);
  }
  if (d.rt60 === null) lyDo.push('Không ước lượng được độ vang ⇒ để khử vang tắt.');
  else if (d.rt60 > 0.42) {
    const muc: MucLs = d.rt60 > 0.9 ? 'manh' : d.rt60 > 0.55 ? 'vua' : 'nhe';
    c.khuVang = { bat: true, muc };
    lyDo.push(`RT60 ước lượng ${d.rt60.toFixed(2)} s ⇒ khử vang ${TEN_MUC[muc].toLowerCase()} (gần đúng).`);
  } else lyDo.push(`RT60 ước lượng ${d.rt60.toFixed(2)} s — phòng khô ⇒ không khử vang.`);
  c.tho = { bat: c.khuOn.bat, muc: 'nhe' };
  if (d.lufs !== null) c.mucLoi = d.lufs;
  if (d.nenDb !== null) c.nenDb = d.nenDb;
  if (d.hoSo) c.hoSo = d.hoSo;
  return { cauHinh: chuanHoaLamSach(c)!, lyDo };
}
