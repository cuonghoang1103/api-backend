/**
 * UI04 — phép tính THUẦN của đồng hồ mức (dải kênh trên rãnh tiếng + mixer dock). Không đụng WebAudio / DOM ⇒ test được.
 *
 * - Mức đọc từ mẫu thời gian thật (AnalyserNode.getFloatTimeDomainData): đỉnh mẫu |x| lớn nhất + RMS, đổi ra dBFS.
 * - Đạn đạo kiểu đồng hồ DAW: lên tức thì, xuống 24 dB/s (đỉnh) · 18 dB/s (RMS); vạch GIỮ ĐỈNH đứng 1,5 s rồi rơi 20 dB/s.
 * - Vùng màu theo token README 0.4: an (< −12 dBFS, --meter-an) · canh (−12…−3, --meter-canh) · dinh (≥ −3, --meter-dinh, "đỏ khi
 *   gần 0 dBFS"). Chạm ≥ −0,1 dBFS (coi như cắt tiếng) ⇒ đèn `cat` sáng tới khi bấm đặt lại.
 */

export const SAN_DB = -60;
export const NGUONG_CANH = -12;
export const NGUONG_DINH = -3;
export const NGUONG_CAT = -0.1;
export const GIU_MS = 1500;
export const ROI_DINH_DB_S = 24;
export const ROI_RMS_DB_S = 18;
export const ROI_GIU_DB_S = 20;

/** Biên độ tuyến tính ⇒ dBFS (0 / âm / NaN ⇒ −∞). */
export const dbfs = (x: number): number => (x > 0 && Number.isFinite(x) ? 20 * Math.log10(x) : -Infinity);

/** Đỉnh + RMS (tuyến tính) của một khối mẫu. */
export function mucCuaMau(mau: ArrayLike<number>): { dinh: number; rms: number } {
  let dinh = 0;
  let tong = 0;
  const n = mau.length;
  for (let i = 0; i < n; i += 1) {
    const v = mau[i];
    const a = v < 0 ? -v : v;
    if (a > dinh) dinh = a;
    tong += v * v;
  }
  return { dinh, rms: n ? Math.sqrt(tong / n) : 0 };
}

/** Gộp các kênh (L/R): đỉnh lớn nhất, RMS = căn trung bình năng lượng. */
export function gopKenh(ds: Array<{ dinh: number; rms: number }>): { dinh: number; rms: number } {
  if (!ds.length) return { dinh: 0, rms: 0 };
  let dinh = 0;
  let nl = 0;
  for (const d of ds) { if (d.dinh > dinh) dinh = d.dinh; nl += d.rms * d.rms; }
  return { dinh, rms: Math.sqrt(nl / ds.length) };
}

export type VungMuc = 'an' | 'canh' | 'dinh';
export const vungMuc = (db: number): VungMuc => (db >= NGUONG_DINH ? 'dinh' : db >= NGUONG_CANH ? 'canh' : 'an');

/** dBFS ⇒ % chiều cao ống đồng hồ (thang tuyến tính theo dB từ SAN_DB tới 0). */
export function phanTramMuc(db: number, san = SAN_DB): number {
  if (!Number.isFinite(db) || db <= san) return 0;
  return Math.min(100, ((db - san) / -san) * 100);
}

/** Trạng thái hiển thị một ống đồng hồ (dB đã qua đạn đạo). */
export interface DongHoKenh {
  dinhDb: number;
  rmsDb: number;
  giuDb: number;
  /** performance.now() lúc vạch giữ đỉnh được đặt lần cuối. */
  giuLuc: number;
  /** Đã chạm ≈ 0 dBFS kể từ lần đặt lại. */
  cat: boolean;
}

export const DONG_HO_IM: DongHoKenh = { dinhDb: -Infinity, rmsDb: -Infinity, giuDb: -Infinity, giuLuc: 0, cat: false };

const roi = (cu: number, moi: number, dbMoiGiay: number, dt: number): number => {
  if (moi >= cu || !Number.isFinite(cu)) return moi;
  const h = cu - dbMoiGiay * dt;
  return h <= SAN_DB ? (moi > SAN_DB ? moi : -Infinity) : Math.max(moi, h);
};

/**
 * Một nhịp đồng hồ: `do_` = mức đo được khối này (tuyến tính; null = không có tiếng / đồ thị không chạy ⇒ coi như im),
 * `bay` = performance.now(), `dtMs` = thời gian từ nhịp trước.
 */
export function buocDongHo(cu: DongHoKenh, do_: { dinh: number; rms: number } | null, bay: number, dtMs: number): DongHoKenh {
  const dt = Math.max(0, Math.min(1, dtMs / 1000));
  const dinhMoi = do_ ? dbfs(do_.dinh) : -Infinity;
  const rmsMoi = do_ ? dbfs(do_.rms) : -Infinity;
  const dinhDb = roi(cu.dinhDb, dinhMoi, ROI_DINH_DB_S, dt);
  const rmsDb = roi(cu.rmsDb, rmsMoi, ROI_RMS_DB_S, dt);
  let { giuDb, giuLuc } = cu;
  if (dinhMoi >= giuDb || !Number.isFinite(giuDb)) {
    if (Number.isFinite(dinhMoi)) { giuDb = dinhMoi; giuLuc = bay; }
  } else if (bay - giuLuc > GIU_MS) {
    // Hết thời gian giữ: rơi dần, không rơi dưới mức đỉnh đang hiện.
    const h = giuDb - ROI_GIU_DB_S * dt;
    giuDb = h <= SAN_DB ? -Infinity : Math.max(dinhDb, h);
  }
  return { dinhDb, rmsDb, giuDb, giuLuc, cat: cu.cat || dinhMoi >= NGUONG_CAT };
}

/** Đặt lại vạch giữ đỉnh + đèn cắt (bấm vào đồng hồ). */
export const datLaiGiu = (d: DongHoKenh): DongHoKenh => ({ ...d, giuDb: -Infinity, giuLuc: 0, cat: false });

/** Hai trạng thái có khác nhau đủ để vẽ lại không (tránh render khi đứng im). */
export function khacDangKe(a: DongHoKenh, b: DongHoKenh): boolean {
  const k = (x: number, y: number) => (Number.isFinite(x) || Number.isFinite(y)) && Math.abs((Number.isFinite(x) ? x : SAN_DB - 1) - (Number.isFinite(y) ? y : SAN_DB - 1)) >= 0.25;
  return a.cat !== b.cat || k(a.dinhDb, b.dinhDb) || k(a.rmsDb, b.rmsDb) || k(a.giuDb, b.giuDb);
}

/** "−3,0" — số dB kiểu Việt, dấu trừ thật; −∞ ⇒ "−∞". */
export function soDb(db: number, le = 1): string {
  if (db === -Infinity) return '−∞';
  if (!Number.isFinite(db)) return '—';
  const s = (Math.round(db * 10 ** le) / 10 ** le).toFixed(le).replace('.', ',');
  return s.startsWith('-') ? `−${s.slice(1)}` : s;
}

/**
 * Nhãn preset GỌN cho dải kênh của mixer dock (mỗi dải chỉ ~60 px ở cửa sổ 1180 px ⇒ "Không xử lý" từng bị cắt thành
 * "Không x…"). Bỏ tiền tố trùng tên kênh ("Giọng podcast" ⇒ "Podcast", "Nhạc nền dịu" ⇒ "Dịu"); "Không xử lý" ⇒ "Gốc".
 * Tên đầy đủ luôn có ở `title` + `aria-label` (xem `goiYPreset`).
 */
export function nhanPresetNgan(ten: string): string {
  const t = ten.trim();
  if (!t || t === 'Không xử lý') return 'Gốc';
  const bo = t.replace(/^(giọng|nhạc nền|nhạc|hiệu ứng)\s+/iu, '').trim();
  const r = bo || t;
  return r.charAt(0).toLocaleUpperCase('vi') + r.slice(1);
}

/** Câu giải thích đầy đủ của nhãn preset (tooltip + đọc màn hình). */
export function goiYPreset(tenKenh: string, ten: string): string {
  const day = ten === 'Không xử lý' ? 'Không xử lý — tiếng gốc, chưa áp preset nào' : `Preset: ${ten}`;
  return `${tenKenh}: ${day}. Đổi ở Âm thanh › Mixer.`;
}

/** Ghi chú trên dock khi đồng hồ tắt: một câu ngắn + lời giải thích vì sao (tooltip). */
export const GHI_CHU_DONG_HO = {
  ngan: 'Đồng hồ chỉ đo khi bật “Nghe như bản xuất”.',
  viSao:
    'Đồng hồ đo đúng tiếng của bản xuất (mixer, làm sạch, chuẩn hoá), lấy từ chế độ “Nghe như bản xuất”. Chế độ này tắt sẵn cho nhẹ máy; '
    + 'khi tắt, video phát tiếng thô nên không có gì để đo. Bản xuất vẫn luôn áp mixer dù đồng hồ tắt.',
} as const;

/** Số dB gọn cho nhãn chật: bỏ ",0" ở số chẵn ("−2,0" ⇒ "−2", "−1,5" giữ). */
export const soDbGon = (db: number): string => soDb(db).replace(/,0$/, '');

/** MIXER-PSM — nhãn gọn của pan: 0 ⇒ "Giữa", −40 ⇒ "T40", +100 ⇒ "P100" (trái / phải). */
export function nhanPan(pan: number | undefined): string {
  const p = Math.round(pan ?? 0);
  return !p ? 'Giữa' : p < 0 ? `T${-p}` : `P${p}`;
}
/** Câu đầy đủ của pan (tooltip + đọc màn hình). */
export function moTaPan(pan: number | undefined): string {
  const p = Math.round(pan ?? 0);
  return !p ? 'giữa' : p <= -100 ? 'trái hẳn' : p >= 100 ? 'phải hẳn' : p < 0 ? `lệch trái ${-p}` : `lệch phải ${p}`;
}
