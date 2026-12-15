/**
 * J5 — MIXER kiểu DAW-lite. Phần THUẦN, có test: mô hình dải kênh, chuẩn hoá, preset, và DỊCH MỘT mô tả ra hai phía:
 *   • bản xuất  — chuỗi lọc ffmpeg (`chuoiKenhFfmpeg`, `chanMasterFfmpeg`, `bieuThucKf`), cắm trong `lenhXuat.ts`;
 *   • xem trước — `shared/mixerDsp.ts › BoXuLyKenh` (chép đúng thuật toán các bộ lọc ffmpeg đó) chạy trong AudioWorklet.
 *
 * BA KÊNH = ba bus mà bản xuất và đồ thị "Nghe như bản xuất" vốn đã có:
 *   giong — tiếng rãnh chính SAU chuỗi làm sạch (I3) / khử ồn / làm rõ: tiếng video, bản lồng tiếng (rãnh vi / viGoc), tiếng đã
 *           tách, mic rời đã đồng bộ (tiengThay — cũng là "tiếng chính" của multicam);
 *   nhac  — mọi nhạc nền (amPhu kieu 'nhac'), TRƯỚC khi lùi theo lời (ducking);
 *   sfx   — hiệu ứng âm (amPhu kieu 'sfx') + tiếng của video phủ.
 * Thứ tự trong dải: EQ 4 băng → máy nén → cổng ồn → de-esser → chặn đỉnh → cần gạt → pan. Master: cần gạt master → chuẩn hoá
 * về LUFS mục tiêu (khi `amThanh.chuanHoa` bật) → chặn đỉnh.
 *
 * MIXER-PSM 16/12 — pan / solo / cần gạt master (cả ba đều TUỲ CHỌN trong tệp: giá trị mặc định KHÔNG được ghi ra, nên dự án cũ
 * mở lên y nguyên, chuẩn hoá lại không thêm trường nào):
 *   • pan  −100 (trái hẳn) … +100 (phải hẳn), kiểu CÂN BẰNG đẳng công suất trên bus stereo (`heSoPan`): không bao giờ tăng mức,
 *          vặn về một phía thì phía kia nhỏ dần; nguồn mono (hai kênh giống nhau) ⇒ dịch chuyển như pan thường.
 *   • solo — có ≥ 1 dải solo ⇒ các dải KHÔNG solo im (như tắt tiếng) ở CẢ xem trước lẫn bản xuất (`kenhCua` áp sẵn).
 *   • master.amLuong (dB) đứng TRƯỚC chuẩn hoá LUFS + chặn đỉnh ⇒ khi chuẩn hoá bật, độ to cuối vẫn do LUFS mục tiêu quyết định.
 *
 * KHÔNG có `amThanh.mixer` (hoặc dải trung tính) ⇒ không thêm bộ lọc nào: bản xuất y như trước J5.
 *
 * Keyframe âm lượng (`kfAm` của clip rãnh chính và của âm thanh phụ): điểm [giây kể từ ĐẦU khối trên timeline, dB]; nội suy
 * tuyến tính theo dB, giữ mức ở hai đầu. Xem trước nhân `heSoKf`, bản xuất dùng `volume=eval=frame` với `bieuThucKf`.
 */

export type KenhId = 'giong' | 'nhac' | 'sfx';
export const KENH: KenhId[] = ['giong', 'nhac', 'sfx'];
export const TEN_KENH: Record<KenhId | 'master', string> = { giong: 'Giọng / video chính', nhac: 'Nhạc nền', sfx: 'Hiệu ứng', master: 'Master' };

export type KieuBang = 'thap' | 'dinh' | 'cao';
/** Một băng EQ: thap = kệ thấp, dinh = chuông, cao = kệ cao; f Hz, g dB, q. */
export interface BangEq { kieu: KieuBang; f: number; g: number; q: number }

export interface DaiKenh {
  /** Cần gạt (dB, sau mọi khối) −60…+12. */
  amLuong: number;
  tat: boolean;
  eq: { bat: boolean; bang: [BangEq, BangEq, BangEq, BangEq] };
  /** Máy nén: ngưỡng dBFS, tỉ lệ, tấn công / nhả ms, bù dB. */
  nen: { bat: boolean; nguong: number; tiLe: number; tanCong: number; nha: number; bu: number };
  /** Cổng ồn: dưới ngưỡng dBFS thì hạ tối đa `giam` dB (số âm). */
  cong: { bat: boolean; nguong: number; giam: number; tanCong: number; nha: number };
  deEss: { bat: boolean; manh: number };
  /** Chặn đỉnh cuối kênh: trần dBFS. */
  chan: { bat: boolean; tran: number };
  /** Mã preset vừa áp (chỉ để hiện tên; sửa tay bất kỳ thông số nào thì bỏ). */
  preset?: string;
  /** Pan −100 (trái) … +100 (phải); thiếu = 0 (giữa). Chỉ ghi khi khác 0. */
  pan?: number;
  /** Solo: có dải solo ⇒ dải không solo im. Chỉ ghi khi bật. */
  solo?: boolean;
}

export interface Master {
  chan: { bat: boolean; tran: number };
  /** LUFS mục tiêu của cả bản (dùng khi `amThanh.chuanHoa` bật). */
  lufs: number;
  /** Cần gạt master (dB −60…+12), đứng TRƯỚC chuẩn hoá LUFS + chặn đỉnh; thiếu = 0. Chỉ ghi khi khác 0. */
  amLuong?: number;
}

export interface Mixer {
  kenh: Partial<Record<KenhId, DaiKenh>>;
  master: Master;
}

/** Bộ chặn cuối + LUFS của bản xuất trước J5 (alimiter limit=0.794, loudnorm I=−14). */
export const MASTER_MAC_DINH: Master = { chan: { bat: true, tran: -2 }, lufs: -14 };

export const BANG_MAC_DINH: [BangEq, BangEq, BangEq, BangEq] = [
  { kieu: 'thap', f: 100, g: 0, q: 0.71 },
  { kieu: 'dinh', f: 400, g: 0, q: 1 },
  { kieu: 'dinh', f: 3000, g: 0, q: 1 },
  { kieu: 'cao', f: 8000, g: 0, q: 0.71 },
];

export const DAI_MAC_DINH: DaiKenh = {
  amLuong: 0,
  tat: false,
  eq: { bat: false, bang: BANG_MAC_DINH },
  nen: { bat: false, nguong: -20, tiLe: 3, tanCong: 10, nha: 120, bu: 0 },
  cong: { bat: false, nguong: -50, giam: -18, tanCong: 5, nha: 150 },
  deEss: { bat: false, manh: 0.4 },
  chan: { bat: false, tran: -1 },
};

const saoDai = (k: DaiKenh): DaiKenh => JSON.parse(JSON.stringify(k)) as DaiKenh;
const bang = (kieu: KieuBang, f: number, g: number, q: number): BangEq => ({ kieu, f, g, q });

export interface PresetKenh { ma: string; ten: string; moTa: string; hopVoi: KenhId[]; dai: DaiKenh }

export const PRESET_KENH: PresetKenh[] = [
  {
    ma: 'giong-podcast', ten: 'Giọng podcast', hopVoi: ['giong'],
    moTa: 'Cắt ù, bớt đục 250 Hz, nâng độ rõ 3,5 kHz, nén 3:1 cho đều, cổng ồn nhẹ, de-esser, chặn đỉnh −1,5 dB.',
    dai: {
      amLuong: 0, tat: false,
      eq: { bat: true, bang: [bang('thap', 90, -6, 0.71), bang('dinh', 250, -2, 1), bang('dinh', 3500, 3, 1.2), bang('cao', 10000, 2, 0.71)] },
      nen: { bat: true, nguong: -22, tiLe: 3, tanCong: 8, nha: 120, bu: 7 },
      cong: { bat: true, nguong: -50, giam: -12, tanCong: 5, nha: 180 },
      deEss: { bat: true, manh: 0.35 },
      chan: { bat: true, tran: -1.5 },
    },
  },
  {
    ma: 'giong-am', ten: 'Giọng ấm', hopVoi: ['giong'],
    moTa: 'Thêm thân 150 Hz, bớt "hộp" 400 Hz, dịu dải cao, nén nhẹ 2,5:1.',
    dai: {
      amLuong: 0, tat: false,
      eq: { bat: true, bang: [bang('thap', 150, 3, 0.71), bang('dinh', 400, -1.5, 1), bang('dinh', 3000, 1, 1), bang('cao', 9000, -2, 0.71)] },
      nen: { bat: true, nguong: -20, tiLe: 2.5, tanCong: 12, nha: 160, bu: 3.5 },
      cong: { ...DAI_MAC_DINH.cong },
      deEss: { bat: true, manh: 0.25 },
      chan: { bat: true, tran: -1.5 },
    },
  },
  {
    ma: 'nhac-nen-diu', ten: 'Nhạc nền dịu', hopVoi: ['nhac'],
    moTa: 'Khoét dải giọng 2,5 kHz, bớt trầm và chói, nén nhẹ, cần gạt −3 dB — nhạc lùi ra sau lời.',
    dai: {
      amLuong: -3, tat: false,
      eq: { bat: true, bang: [bang('thap', 120, -2, 0.71), bang('dinh', 300, -1, 1), bang('dinh', 2500, -4, 0.8), bang('cao', 8000, -3, 0.71)] },
      nen: { bat: true, nguong: -24, tiLe: 2, tanCong: 20, nha: 250, bu: 0 },
      cong: { ...DAI_MAC_DINH.cong },
      deEss: { ...DAI_MAC_DINH.deEss },
      chan: { bat: true, tran: -6 },
    },
  },
];

/** Tìm preset theo mã hoặc theo tên (không phân biệt hoa thường / dấu cách). */
export function timPreset(x: unknown): PresetKenh | null {
  if (typeof x !== 'string') return null;
  const k = x.trim().toLowerCase();
  return PRESET_KENH.find((p) => p.ma === k || p.ten.toLowerCase() === k) ?? null;
}

const so = (x: unknown, md: number, lo: number, hi: number, le = 100): number => {
  const v = typeof x === 'number' && Number.isFinite(x) ? x : md;
  return Math.round(Math.max(lo, Math.min(hi, v)) * le) / le;
};
const bool = (x: unknown, md: boolean): boolean => (typeof x === 'boolean' ? x : md);
const obj = (x: unknown): Record<string, unknown> => (typeof x === 'object' && x !== null && !Array.isArray(x) ? x as Record<string, unknown> : {});
/** Khối cho phép ghi tắt `true/false` = bật/tắt. */
const khoi = (x: unknown): Record<string, unknown> => (typeof x === 'boolean' ? { bat: x } : obj(x));

function chuanHoaBang(x: unknown, nen: BangEq): BangEq {
  const o = obj(x);
  const kieu = o.kieu === 'thap' || o.kieu === 'dinh' || o.kieu === 'cao' ? o.kieu : nen.kieu;
  return { kieu, f: so(o.f, nen.f, 20, 20000, 1), g: so(o.g, nen.g, -24, 24, 10), q: so(o.q, nen.q, 0.1, 10) };
}

/** Dữ liệu bất kỳ (gộp đè lên `nen`) ⇒ dải kênh hợp lệ. */
export function chuanHoaDai(x: unknown, nen: DaiKenh = DAI_MAC_DINH): DaiKenh {
  const o = obj(x);
  const eq = khoi(o.eq); const n = khoi(o.nen); const c = khoi(o.cong); const d = khoi(o.deEss); const ch = khoi(o.chan);
  const dsBang = Array.isArray(eq.bang) ? eq.bang : [];
  const preset = o.preset === null ? undefined : typeof o.preset === 'string' && timPreset(o.preset) ? timPreset(o.preset)!.ma : (o.preset === undefined ? nen.preset : undefined);
  const pan = Math.round(so(o.pan, nen.pan ?? 0, -100, 100, 1));
  const solo = bool(o.solo, nen.solo ?? false);
  return {
    amLuong: so(o.amLuong, nen.amLuong, -60, 12, 10),
    tat: bool(o.tat, nen.tat),
    eq: { bat: bool(eq.bat, nen.eq.bat), bang: nen.eq.bang.map((b, i) => chuanHoaBang(dsBang[i], b)) as DaiKenh['eq']['bang'] },
    nen: { bat: bool(n.bat, nen.nen.bat), nguong: so(n.nguong, nen.nen.nguong, -60, 0, 10), tiLe: so(n.tiLe, nen.nen.tiLe, 1, 20, 10), tanCong: so(n.tanCong, nen.nen.tanCong, 0.1, 500, 10), nha: so(n.nha, nen.nen.nha, 5, 3000, 1), bu: so(n.bu, nen.nen.bu, 0, 24, 10) },
    cong: { bat: bool(c.bat, nen.cong.bat), nguong: so(c.nguong, nen.cong.nguong, -90, -10, 10), giam: so(c.giam, nen.cong.giam, -60, 0, 10), tanCong: so(c.tanCong, nen.cong.tanCong, 0.1, 500, 10), nha: so(c.nha, nen.cong.nha, 5, 3000, 1) },
    deEss: { bat: bool(d.bat, nen.deEss.bat), manh: so(d.manh, nen.deEss.manh, 0, 1) },
    chan: { bat: bool(ch.bat, nen.chan.bat), tran: so(ch.tran, nen.chan.tran, -24, 0, 10) },
    ...(preset ? { preset } : {}),
    ...(pan ? { pan } : {}),
    ...(solo ? { solo: true } : {}),
  };
}

export function chuanHoaMaster(x: unknown, nen: Master = MASTER_MAC_DINH): Master {
  const o = obj(x);
  const ch = khoi(o.chan);
  const amLuong = so(o.amLuong, nen.amLuong ?? 0, -60, 12, 10);
  return { chan: { bat: bool(ch.bat, nen.chan.bat), tran: so(ch.tran, nen.chan.tran, -12, 0, 10) }, lufs: so(o.lufs, nen.lufs, -30, -8, 10), ...(Math.abs(amLuong) >= 0.05 ? { amLuong } : {}) };
}

/** Dữ liệu bất kỳ ⇒ mixer hợp lệ; không phải object ⇒ undefined (dự án không có mixer). */
export function chuanHoaMixer(x: unknown): Mixer | undefined {
  if (typeof x !== 'object' || x === null || Array.isArray(x)) return undefined;
  const o = x as Record<string, unknown>;
  const k = obj(o.kenh);
  const kenh: Mixer['kenh'] = {};
  for (const id of KENH) if (typeof k[id] === 'object' && k[id] !== null) kenh[id] = chuanHoaDai(k[id]);
  return { kenh, master: chuanHoaMaster(o.master) };
}

/** Dải có làm gì không (trung tính ⇒ bản xuất / xem trước không thêm gì). Solo KHÔNG tính ở đây (nó tác động lên dải KHÁC — `kenhCua`). */
export function daiCoTacDung(k: DaiKenh | undefined | null): k is DaiKenh {
  if (!k) return false;
  return k.tat || Math.abs(k.amLuong) >= 0.05 || (k.eq.bat && k.eq.bang.some((b) => Math.abs(b.g) >= 0.05)) || k.nen.bat || k.cong.bat || (k.deEss.bat && k.deEss.manh > 0) || k.chan.bat || Math.abs(k.pan ?? 0) >= 0.5;
}
/** Có dải nào đang solo không. */
export const coSolo = (m: Mixer | undefined | null): boolean => !!m && KENH.some((id) => !!m.kenh[id]?.solo);
/**
 * Dải HIỆU LỰC của kênh — bản xuất (`lenhXuat`) và xem trước (`mixerDoThi › daiCuaNut`) cùng đọc hàm này, nên solo áp giống
 * nhau ở hai phía: có dải solo mà kênh này không solo ⇒ dải của nó với `tat = true` (im). Trung tính ⇒ null.
 */
export function kenhCua(m: Mixer | undefined | null, id: KenhId): DaiKenh | null {
  if (!m) return null;
  const k = m.kenh[id];
  if (coSolo(m) && !k?.solo) return { ...(k ?? DAI_MAC_DINH), tat: true };
  return daiCoTacDung(k) ? k : null;
}
export const masterCua = (m: Mixer | undefined | null): Master => m?.master ?? MASTER_MAC_DINH;
/** Cần gạt master (dB) — 0 khi không có mixer / không đặt. */
export const gatMaster = (m: Mixer | undefined | null): number => m?.master.amLuong ?? 0;
/** Mixer có đổi gì so với đường cũ không. */
export const mixerCoTacDung = (m: Mixer | undefined | null): m is Mixer =>
  !!m && (KENH.some((id) => kenhCua(m, id) !== null) || JSON.stringify(m.master) !== JSON.stringify(MASTER_MAC_DINH));

/** Áp preset lên một kênh (thay cả dải, giữ `tat` / `pan` / `solo`). `null` ⇒ dải về mặc định. */
export function apPreset(m: Mixer | undefined, kenh: KenhId, preset: string | null): { mixer: Mixer; loi?: string } {
  const goc: Mixer = m ? { kenh: { ...m.kenh }, master: m.master } : { kenh: {}, master: MASTER_MAC_DINH };
  if (preset === null) { delete goc.kenh[kenh]; return { mixer: goc }; }
  const p = timPreset(preset);
  if (!p) return { mixer: goc, loi: `Không có preset "${preset}". Có: ${PRESET_KENH.map((x) => `${x.ma} (${x.ten})`).join(', ')}.` };
  const cu = goc.kenh[kenh];
  // Preset thay phần XỬ LÝ; vị trí trong bản trộn (tắt tiếng / pan / solo) giữ nguyên.
  goc.kenh[kenh] = { ...saoDai(p.dai), tat: cu?.tat ?? false, preset: p.ma, ...(cu?.pan ? { pan: cu.pan } : {}), ...(cu?.solo ? { solo: true } : {}) };
  return { mixer: goc };
}

/** Gộp thay đổi vào một kênh (hoặc 'master'). Sửa tay ⇒ bỏ nhãn preset. */
export function suaKenh(m: Mixer | undefined, kenh: KenhId | 'master', thayDoi: unknown): Mixer {
  const goc: Mixer = m ? { kenh: { ...m.kenh }, master: m.master } : { kenh: {}, master: MASTER_MAC_DINH };
  if (kenh === 'master') return { ...goc, master: chuanHoaMaster(thayDoi, goc.master) };
  const td = obj(thayDoi);
  const chiCanGat = Object.keys(td).every((x) => x === 'amLuong' || x === 'tat' || x === 'pan' || x === 'solo');
  goc.kenh[kenh] = chuanHoaDai({ ...td, ...(chiCanGat ? {} : { preset: null }) }, goc.kenh[kenh] ?? DAI_MAC_DINH);
  return goc;
}

// ── Dịch sang ffmpeg ───────────────────────────────────────────────────────────────────────────────────────────

const lin = (db: number): string => String(Number(Math.pow(10, db / 20).toPrecision(6)));
const g2 = (x: number): string => String(Math.round(x * 100) / 100);
const LOC_BANG: Record<KieuBang, string> = { thap: 'lowshelf', dinh: 'equalizer', cao: 'highshelf' };

/** Chặn đỉnh `alimiter` trần `tran` dBFS (nhìn trước 5 ms, có bù trễ, không tự nâng mức). */
export const chanFfmpeg = (tran: number): string => `alimiter=limit=${lin(Math.max(-24, Math.min(0, tran)))}:attack=5:release=50:level=false:latency=true`;

/**
 * Hệ số pan [trái, phải] cho pan −100…+100 — kiểu cân bằng đẳng công suất: x = (pan/100 + 1)/2, trái = min(1, √2·cos(x·π/2)),
 * phải = min(1, √2·sin(x·π/2)). Giữa = [1, 1] (không đổi gì), trái hẳn = [1, 0], phải hẳn = [0, 1], −50 ⇒ phải ≈ 0,541 (−5,3 dB).
 * Bản xuất (`pan=stereo|c0=gL*c0|c1=gR*c1`) và xem trước (`mixerDsp › BoXuLyKenh`) dùng CHUNG hàm này.
 */
export function heSoPan(pan: number | undefined): [number, number] {
  const p = Math.max(-100, Math.min(100, Math.round(pan ?? 0)));
  if (!p) return [1, 1];
  const x = ((p / 100 + 1) / 2) * (Math.PI / 2);
  // làm tròn 6 chữ số THẬP PHÂN (không phải 6 chữ số có nghĩa): cos(π/2) = 6e-17 thành "8.65956e-17*c0" trong chuỗi ffmpeg.
  const g = (v: number) => Math.max(0, Math.min(1, Math.round(Math.SQRT2 * v * 1e6) / 1e6));
  return [g(Math.cos(x)), g(Math.sin(x))];
}
/** Bộ lọc pan của ffmpeg (null khi ở giữa). Ép stereo trước: bus nào lỡ là mono cũng có đủ c0/c1. */
export function panFfmpeg(pan: number | undefined): string | null {
  const [l, r] = heSoPan(pan);
  if (l === 1 && r === 1) return null;
  return `aformat=channel_layouts=stereo,pan=stereo|c0=${l}*c0|c1=${r}*c1`;
}

/** CHUỖI LỌC của một dải kênh (tuyến tính, một vào một ra). Dải trung tính ⇒ null. */
export function chuoiKenhFfmpeg(k: DaiKenh | undefined | null): string | null {
  if (!daiCoTacDung(k)) return null;
  if (k.tat) return 'volume=0';
  const f: string[] = [];
  if (k.eq.bat) for (const b of k.eq.bang) if (Math.abs(b.g) >= 0.05) f.push(`${LOC_BANG[b.kieu]}=f=${g2(b.f)}:t=q:w=${g2(b.q)}:g=${g2(b.g)}`);
  if (k.nen.bat) f.push(`acompressor=threshold=${lin(k.nen.nguong)}:ratio=${g2(k.nen.tiLe)}:attack=${g2(k.nen.tanCong)}:release=${g2(k.nen.nha)}:makeup=${lin(k.nen.bu)}:knee=2.82843:detection=rms:link=average`);
  if (k.cong.bat) f.push(`agate=threshold=${lin(k.cong.nguong)}:ratio=2:range=${lin(k.cong.giam)}:attack=${g2(k.cong.tanCong)}:release=${g2(k.cong.nha)}:knee=2.82843:detection=rms:link=average`);
  if (k.deEss.bat && k.deEss.manh > 0) f.push(`deesser=i=${g2(k.deEss.manh)}:m=0.5:f=0.5:s=o`);
  if (k.chan.bat) f.push(chanFfmpeg(k.chan.tran));
  if (Math.abs(k.amLuong) >= 0.05) f.push(`volume=${g2(k.amLuong)}dB`);
  const pan = panFfmpeg(k.pan);
  if (pan) f.push(pan);
  return f.length ? f.join(',') : null;
}

// ── Keyframe âm lượng ──────────────────────────────────────────────────────────────────────────────────────────

/** [giây kể từ đầu khối trên timeline, dB]. */
export type DiemAm = [number, number];
export const KF_DB_MIN = -60;
export const KF_DB_MAX = 12;

/** Dữ liệu bất kỳ ⇒ danh sách điểm đã sắp, kẹp, bỏ trùng mốc (≤ 200 điểm); rỗng ⇒ undefined. */
export function chuanHoaKfAm(v: unknown): DiemAm[] | undefined {
  if (!Array.isArray(v)) return undefined;
  const ds: DiemAm[] = [];
  for (const x of v.slice(0, 400)) {
    const t = Array.isArray(x) ? x[0] : obj(x).t;
    const d = Array.isArray(x) ? x[1] : obj(x).db;
    if (typeof t !== 'number' || typeof d !== 'number' || !Number.isFinite(t) || !Number.isFinite(d) || t < 0 || t > 86400) continue;
    ds.push([Math.round(t * 1000) / 1000, Math.round(Math.max(KF_DB_MIN, Math.min(KF_DB_MAX, d)) * 10) / 10]);
  }
  ds.sort((a, b) => a[0] - b[0]);
  const ra: DiemAm[] = [];
  for (const p of ds) { if (ra.length && p[0] - ra[ra.length - 1][0] < 0.01) ra[ra.length - 1] = [ra[ra.length - 1][0], p[1]]; else ra.push(p); }
  return ra.length ? ra.slice(0, 200) : undefined;
}

/** Mức (dB) của đường keyframe tại giây `t` (kể từ đầu khối). Không có điểm ⇒ 0. */
export function dbTaiKf(kf: DiemAm[] | undefined, t: number): number {
  if (!kf?.length) return 0;
  if (t <= kf[0][0]) return kf[0][1];
  for (let i = 1; i < kf.length; i += 1) {
    if (t < kf[i][0]) { const [t0, d0] = kf[i - 1]; const [t1, d1] = kf[i]; return d0 + ((d1 - d0) * (t - t0)) / (t1 - t0); }
  }
  return kf[kf.length - 1][1];
}
/** Hệ số tuyến tính của đường keyframe tại `t`. */
export const heSoKf = (kf: DiemAm[] | undefined, t: number): number => (kf?.length ? Math.pow(10, dbTaiKf(kf, t) / 20) : 1);

/**
 * K5 — CỘNG hai đường keyframe (dB): đường tay `kfAm` + đường ducking tự động `kfTuDong` của âm thanh phụ. Tổng hai hàm tuyến
 * tính từng khúc vẫn tuyến tính từng khúc với mốc = hợp hai bộ mốc ⇒ lấy mẫu đúng tại các mốc là CHÍNH XÁC (không xấp xỉ).
 * Xem trước + bản xuất cùng đọc kết quả này. Không đường nào ⇒ undefined; một đường ⇒ chính nó.
 */
export function congKf(a: DiemAm[] | undefined, b: DiemAm[] | undefined): DiemAm[] | undefined {
  if (!a?.length) return b?.length ? b : undefined;
  if (!b?.length) return a;
  const moc = [...new Set([...a, ...b].map((p) => p[0]))].sort((x, y) => x - y);
  const ra = moc.map((t) => [t, Math.round(Math.max(KF_DB_MIN, Math.min(KF_DB_MAX, dbTaiKf(a, t) + dbTaiKf(b, t))) * 10) / 10] as DiemAm);
  return ra; // chỉ để dựng tiếng, không lưu ⇒ không cắt trần 200 điểm của chuanHoaKfAm (cắt là mất đuôi đường).
}
/** Đường âm lượng THỰC của một âm thanh phụ (keyframe tay + ducking tự động K5). */
const demHieuLuc = new WeakMap<object, DiemAm[] | undefined>();
export function kfHieuLuc(m: { kfAm?: DiemAm[]; kfTuDong?: DiemAm[] }): DiemAm[] | undefined {
  if (!m.kfTuDong?.length) return m.kfAm; // không ducking tự động ⇒ y như trước K5
  if (demHieuLuc.has(m)) return demHieuLuc.get(m); // xem trước gọi mỗi khung — đối tượng dự án bất biến nên nhớ theo đối tượng
  const kf = congKf(m.kfAm, m.kfTuDong);
  demHieuLuc.set(m, kf);
  return kf;
}

/**
 * Biểu thức `volume` của ffmpeg (theo `t` = giây của luồng, bắt đầu từ 0 ở đầu khối) cho đường keyframe — TỔNG PHẲNG, không lồng:
 * dB(t) = d0 + Σ (d[i+1] − d[i]) · clip((t − t[i]) / (t[i+1] − t[i]), 0, 1). Dùng: `volume=eval=frame:volume='<biểu thức>'`.
 */
export function bieuThucKf(kf: DiemAm[] | undefined): string | null {
  if (!kf?.length) return null;
  const s = (x: number) => String(Math.round(x * 1000) / 1000);
  let e = s(kf[0][1]);
  for (let i = 1; i < kf.length; i += 1) {
    const d = kf[i][1] - kf[i - 1][1];
    if (Math.abs(d) < 0.05) continue;
    e += `${d < 0 ? '-' : '+'}${s(Math.abs(d))}*clip((t-${s(kf[i - 1][0])})/${s(kf[i][0] - kf[i - 1][0])}\\,0\\,1)`;
  }
  return `pow(10\\,(${e})/20)`;
}
/** Bộ lọc `volume` theo keyframe (null khi không có điểm). */
export const locKf = (kf: DiemAm[] | undefined): string | null => { const e = bieuThucKf(kf); return e ? `volume=eval=frame:volume='${e}'` : null; };

/** Tách đường keyframe tại giây `x` của khối (cắt clip): hai nửa giữ đúng mức tại chỗ cắt. */
export function catKf(kf: DiemAm[] | undefined, x: number): [DiemAm[] | undefined, DiemAm[] | undefined] {
  if (!kf?.length) return [undefined, undefined];
  const tai = Math.round(dbTaiKf(kf, x) * 10) / 10;
  const trai = chuanHoaKfAm([...kf.filter((p) => p[0] < x - 0.005), [x, tai]]);
  const phai = chuanHoaKfAm([[0, tai], ...kf.filter((p) => p[0] > x + 0.005).map((p) => [p[0] - x, p[1]])]);
  return [trai, phai];
}

/** Thêm / dời một điểm (trùng mốc trong 0,02 s ⇒ thay). */
export function datDiemKf(kf: DiemAm[] | undefined, t: number, db: number): DiemAm[] {
  return chuanHoaKfAm([...(kf ?? []).filter((p) => Math.abs(p[0] - t) >= 0.02), [Math.max(0, t), db]]) ?? [];
}

/**
 * "Hạ (hoặc nâng) `db` dB từ giây `a` tới `b` của khối, vào/ra mềm `mem` giây": bốn điểm quanh khoảng, giữ các điểm ngoài khoảng.
 */
export function kfHaDoan(kf: DiemAm[] | undefined, a: number, b: number, db: number, mem = 0.3): DiemAm[] {
  const A = Math.max(0, Math.min(a, b)); const B = Math.max(a, b);
  const m = Math.max(0.02, Math.min(mem, (B - A) / 2));
  const ngoai = (kf ?? []).filter((p) => p[0] < A - 0.005 || p[0] > B + 0.005);
  const truoc = dbTaiKf(kf, A); const sau = dbTaiKf(kf, B);
  return chuanHoaKfAm([...ngoai, [A, truoc], [A + m, truoc + db], [B - m, sau + db], [B, sau]]) ?? [];
}

// ── Đồng hồ ────────────────────────────────────────────────────────────────────────────────────────────────────

/** LUFS của trung bình `n` khối 100 ms cuối (4 = momentary 400 ms, 30 = short-term 3 s); chưa đủ khối ⇒ dùng số đang có. */
export function lufsCuaKhoi(nangLuong: number[], n: number): number {
  const a = nangLuong.slice(-n);
  if (!a.length) return -Infinity;
  const tb = a.reduce((x, y) => x + y, 0) / a.length;
  return tb > 0 ? -0.691 + 10 * Math.log10(tb) : -Infinity;
}
