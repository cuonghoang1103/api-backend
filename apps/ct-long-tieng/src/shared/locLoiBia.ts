/**
 * Chống Whisper BỊA LỜI ở chỗ không có người nói (đoạn im, nhạc, tiếng nền) — phần THUẦN, test được:
 *
 *  1. TRƯỚC khi chép (VAD năng lượng): chia tệp thành vùng `noi` (có tiếng, lên xuống theo âm tiết) / `nhac` (to ĐỀU —
 *     nhạc, ồn liên tục) / im (bỏ). Whisper chỉ nghe các vùng có tiếng (`clip_timestamps`), mỗi vùng một đoạn riêng ⇒
 *     đoạn nhạc dài không kéo Whisper "đoán" sang cả lời nói thật ngay sau nó (đo thật: nhạc 14 s trước lời nói làm mất
 *     trọn câu đầu và thay bằng "Các bạn có thể nhớ like và share video…").
 *  2. SAU khi chép (`locCauBia`): CHỈ bỏ câu khi có bằng chứng từ ÂM THANH hoặc độ tin của Whisper — câu rơi vào chỗ
 *     VAD báo im, nhét quá nhiều chữ vào khoảng quá ngắn, nằm trên tiếng đều (nhạc / ồn) mà Whisper không chắc,
 *     logprob / xác suất từ rất thấp. Mẫu chữ bịa kinh điển ("Hãy subscribe cho kênh Ghiền Mì Gõ…", "Thanks for
 *     watching", 字幕…) chỉ HẠ NGƯỠNG: khớp mẫu + một tín hiệu yếu ⇒ bỏ; khớp mẫu mà âm thanh là lời nói rõ ⇒ GIỮ.
 */

export type LoaiVung = 'noi' | 'nhac';
export interface VungAm { a: number; b: number; loai: LoaiVung }

/** Một đoạn Whisper trả về (mlx-whisper), kèm số đo độ tin. */
export interface DoanWhisper {
  start: number;
  end: number;
  text: string;
  /** Xác suất "không có lời" của đoạn (0..1). */
  no_speech_prob?: number;
  /** Log-xác suất trung bình token (≤ 0; càng âm càng đoán mò). */
  avg_logprob?: number;
  compression_ratio?: number;
  words?: Array<{ a: number; b: number; w: string; p?: number }>;
}

export type LyDoBia = 'mau-bia' | 'im' | 'nhanh-qua' | 'nhac' | 'lap' | 'khong-loi' | 'tin-thap';

// ── 1. VAD năng lượng ────────────────────────────────────────────────────────

/** RMS từng khung `khung` giây của tiếng mono `am` (tần số `sr`). */
export function rmsKhung(am: Float32Array, sr: number, khung = 0.03): Float64Array {
  const n = Math.max(1, Math.round(sr * khung));
  const m = Math.floor(am.length / n);
  const ra = new Float64Array(m);
  for (let i = 0; i < m; i += 1) {
    let s = 0;
    for (let j = i * n; j < (i + 1) * n; j += 1) s += am[j] * am[j];
    ra[i] = Math.sqrt(s / n);
  }
  return ra;
}

const phanVi = (xs: Float64Array | number[], q: number): number => {
  const s = Array.from(xs).sort((a, b) => a - b);
  if (!s.length) return 0;
  return s[Math.min(s.length - 1, Math.max(0, Math.floor(q * (s.length - 1))))];
};

export interface TuyChonVung {
  khung?: number;
  /** Chỗ im ngắn hơn chừng này (giây) coi như ngắt hơi — gộp vào vùng có tiếng. */
  imToiThieu?: number;
  /** Đệm hai đầu vùng (giây) để không cắt mất âm đầu / cuối từ. */
  dem?: number;
  /** Nhạc phải liền ít nhất chừng này giây mới tách thành vùng nhạc riêng. */
  nhacToiThieu?: number;
}

/**
 * Vùng có tiếng của tệp từ RMS từng khung (`rmsKhung`). Ngưỡng tự thích nghi: sàn ồn (phân vị 10) + 3..10 dB tuỳ độ
 * chênh sàn ↔ đỉnh — bản thu yên tĩnh dùng +10 dB, nhạc to đều (chênh ít) chỉ +3..6 dB. Trong vùng có tiếng, ô 1 s có
 * "tỉ lệ khung nhỏ" (dưới nửa trung bình) < 0,1 là tiếng ĐỀU (nhạc / ồn) — lời nói luôn ngắt theo âm tiết.
 */
export interface KetQuaVung {
  vung: VungAm[];
  nguongDb: number;
  /**
   * "Tỉ lệ khung nhỏ" của từng ô 1 s tính từ đầu tệp (0..1; -1 = ô im). Lời nói ngắt theo âm tiết ⇒ ~0,2–0,5; nhạc /
   * ồn liên tục ⇒ ~0–0,1. Là BẰNG CHỨNG ÂM THANH cho bộ lọc câu bịa (không dựa vào chữ Whisper viết ra).
   */
  ler: number[];
}

/** Tỉ lệ khung nhỏ (dưới nửa trung bình) của từng ô `w` khung; ô dưới ngưỡng im ⇒ -1. */
function lerTungO(rms: Float64Array | number[], w: number, nguongDb: number): number[] {
  const ra: number[] = [];
  for (let k = 0; k + Math.ceil(w / 2) <= rms.length; k += w) {
    const r = Array.from(rms.slice(k, Math.min(rms.length, k + w)));
    const tb = r.reduce((x, y) => x + y, 0) / r.length;
    const to = Math.max(...r);
    ra.push(20 * Math.log10(to + 1e-9) <= nguongDb ? -1 : Math.round((r.filter((x) => x < 0.5 * tb).length / r.length) * 100) / 100);
  }
  return ra;
}

export function vungAm(rms: Float64Array | number[], o: TuyChonVung = {}): KetQuaVung {
  const khung = o.khung ?? 0.03;
  const imToiThieu = o.imToiThieu ?? 1.5;
  const dem = o.dem ?? 0.3;
  const nhacToiThieu = o.nhacToiThieu ?? 3;
  const m = rms.length;
  const tl = m * khung;
  if (!m) return { vung: [], nguongDb: -99, ler: [] };
  const db = Array.from(rms, (r) => 20 * Math.log10(r + 1e-9));
  const san = phanVi(db, 0.1);
  const dinh = phanVi(db, 0.95);
  const nguongDb = Math.max(-55, san + Math.min(10, Math.max(3, (dinh - san) * 0.4)));
  // Tiếng to ĐỀU suốt tệp (sàn ≈ đỉnh: nhạc nén, ồn máy, âm thử) ⇒ một vùng "nhac" phủ cả tệp, không coi là im.
  if (dinh - san < 6 && dinh > -45) return { vung: [{ a: 0, b: Math.round(tl * 100) / 100, loai: 'nhac' }], nguongDb, ler: lerTungO(rms, Math.max(1, Math.round(1 / khung)), -999) };
  // Chuỗi khung có tiếng, gộp lỗ ngắn.
  const doan: Array<[number, number]> = [];
  for (let i = 0; i < m;) {
    if (db[i] > nguongDb) {
      let j = i;
      while (j < m && db[j] > nguongDb) j += 1;
      const lo = Math.round(imToiThieu / khung);
      const cuoi = doan[doan.length - 1];
      if (cuoi && i - cuoi[1] < lo) cuoi[1] = j; else doan.push([i, j]);
      i = j;
    } else i += 1;
  }
  const w = Math.max(1, Math.round(1 / khung));
  const ws = Math.max(1, Math.round(nhacToiThieu));
  const vung: VungAm[] = [];
  for (const [a, b] of doan) {
    if ((b - a) * khung < 0.2) continue;
    const deu: boolean[] = [];
    for (let k = a; k < b; k += w) {
      const r = Array.from(rms.slice(k, Math.min(b, k + w)));
      const tb = r.reduce((s, x) => s + x, 0) / Math.max(1, r.length);
      deu.push(r.length >= w / 2 && r.filter((x) => x < 0.5 * tb).length / r.length < 0.1);
    }
    const nhan: LoaiVung[] = deu.map(() => 'noi');
    for (let k = 0; k < deu.length;) {
      if (!deu[k]) { k += 1; continue; }
      let j = k;
      while (j < deu.length && deu[j]) j += 1;
      if (j - k >= ws) for (let t = k; t < j; t += 1) nhan[t] = 'nhac';
      k = j;
    }
    let dau = a;
    for (let k = 1; k <= nhan.length; k += 1) {
      if (k === nhan.length || nhan[k] !== nhan[k - 1]) {
        const cuoi = Math.min(b, a + k * w);
        vung.push({ a: dau * khung, b: cuoi * khung, loai: nhan[k - 1] });
        dau = cuoi;
      }
    }
  }
  // Đệm biên giáp chỗ im (không đệm chỗ nối nhạc ↔ nói — hai vùng liền nhau).
  for (let i = 0; i < vung.length; i += 1) {
    const v = vung[i];
    if (i === 0 || vung[i - 1].b < v.a - 1e-6) v.a = Math.max(0, v.a - dem);
    if (i === vung.length - 1 || vung[i + 1].a > v.b + 1e-6) v.b = Math.min(tl, v.b + dem);
  }
  for (let i = 1; i < vung.length; i += 1) if (vung[i].a < vung[i - 1].b) vung[i].a = vung[i - 1].b;
  return { vung: vung.map((v) => ({ a: Math.round(v.a * 100) / 100, b: Math.round(v.b * 100) / 100, loai: v.loai })), nguongDb, ler: lerTungO(rms, w, nguongDb) };
}

/** `clip_timestamps` cho Whisper: "a1,b1,a2,b2,…" (mỗi vùng chép riêng). Rỗng ⇒ "" (không có tiếng nào). */
export const clipTimestamps = (vung: VungAm[]): string => vung.filter((v) => v.b - v.a >= 0.1).map((v) => `${v.a},${v.b}`).join(',');

// ── 2. Lọc câu bịa sau khi chép ──────────────────────────────────────────────

const khongDau = (s: string): string => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/**
 * Mẫu chữ Whisper hay bịa (học từ phụ đề kênh YouTube). CHỈ là điểm NGHI NGỜ: khớp mẫu thì hạ ngưỡng các tín hiệu âm
 * thanh / độ tin, KHÔNG bao giờ tự bỏ câu — người thật vẫn nói "Thank you for watching" hay "nhớ subscribe kênh".
 * So trên chữ KHÔNG DẤU, chữ thường, bỏ dấu câu.
 */
export const MAU_NGHI_BIA: RegExp[] = [
  /\bghien mi go\b/, /\bla la school\b/, /\bamara\b/, /\bsubtitles? by\b/, /\bsub by\b/,
  /\bkhong bo lo nhung video hap dan\b/, /\bde khong bo lo nhung video\b/,
  /\bhay subscribe cho kenh\b/, /\bdang ky kenh de ung ho kenh\b/, /\bnho like va share video nay de ung ho kenh\b/,
  /\bthanks? (you )?for watching\b/, /\bplease subscribe\b/, /\bdon t forget to (like|subscribe)\b/,
  /\bvietsub\b/, /\bphu de (boi|duoc thuc hien)\b/,
  /字幕/, /请不吝点赞/, /订阅/, /訂閱/, /点赞/,
  /\bsubscribe\b/, /\bdang ky kenh\b/, /\bung ho kenh\b/, /\blike va share\b/, /\bbam chuong\b/, /\bnhan chuong\b/,
  /^(xin )?cam on( cac ban)?( da (xem|theo doi|lang nghe))?( video)?( nhe| a)?$/, /\bhen gap lai (cac ban )?(trong|o) (nhung|cac) video\b/,
  /^(thank you|thanks|bye|we ll be right back|you|music|am nhac|nhac|applause|laughter|silence)$/,
  /^(hmm+|um+|uh+|ah+|oh+|mm+)$/,
];

/** Độ trùng (giây) của [a, b] với các vùng (lọc theo loại nếu có). */
function trung(a: number, b: number, vung: VungAm[], loai?: LoaiVung): number {
  let s = 0;
  for (const v of vung) if (!loai || v.loai === loai) s += Math.max(0, Math.min(b, v.b) - Math.max(a, v.a));
  return s;
}

export interface KetQuaLoc<T> { giu: T[]; bo: Array<T & { lyDo: LyDoBia }> }

/**
 * Lọc câu bịa. `vung` = vùng có tiếng từ `vungAm` (rỗng ⇒ không biết ⇒ bỏ qua các luật dựa trên vùng).
 * Giữ nguyên thứ tự; câu bị bỏ trả kèm lý do (để báo người dùng / ghi số đo).
 */
export function locCauBia<T extends DoanWhisper>(ds: T[], vung: VungAm[] = [], ler: number[] = []): KetQuaLoc<T> {
  const giu: T[] = [];
  const bo: Array<T & { lyDo: LyDoBia }> = [];
  const coVung = vung.length > 0;
  for (const s of ds) {
    const chu = khongDau(s.text);
    const dai = Math.max(0.05, s.end - s.start);
    const p = s.words?.length ? s.words.reduce((x, w) => x + (w.p ?? 1), 0) / s.words.length : 1;
    const lp = s.avg_logprob ?? 0;
    const ns = s.no_speech_prob ?? 0;
    const tyTieng = coVung ? trung(s.start, s.end, vung) / dai : 1;
    const tyNhac = coVung ? trung(s.start, s.end, vung, 'nhac') / dai : 0;
    // Độ "đều" trung bình của các ô 1 s câu phủ (bằng chứng âm thanh: lời nói ngắt quãng, nhạc / ồn đều).
    const o = ler.slice(Math.floor(s.start), Math.max(Math.floor(s.start) + 1, Math.ceil(s.end))).filter((x) => x >= 0);
    const lerTb = o.length ? o.reduce((x, y) => x + y, 0) / o.length : -1;
    const deu = lerTb >= 0 && lerTb < 0.12;
    const nghi = MAU_NGHI_BIA.some((r) => r.test(chu));
    // Tín hiệu yếu (âm thanh hoặc độ tin của Whisper) — chỉ đủ để bỏ câu khi chữ khớp mẫu nghi ngờ. Ngưỡng "đều" nới
    // lên 0,2 khi khớp mẫu: câu nói thật đo được 0,2–0,5 trung bình; ồn phố / nhạc có trống 0,13–0,17 (đo 15/12).
    const yeu = (lerTb >= 0 && lerTb < 0.2) || tyNhac >= 0.5 || tyTieng < 0.6 || lp < -0.5 || p < 0.6 || ns > 0.3;
    const soKyTu = s.text.replace(/\s+/g, '').length;
    const lyDo: LyDoBia | null = !chu ? 'tin-thap'
      // Bằng chứng âm thanh mạnh: câu rơi gần trọn vào chỗ VAD báo im.
      : tyTieng < 0.3 ? 'im'
        // Mốc thời gian của chính Whisper: nhét > 30 ký tự/giây (người nói nhanh nhất ~20) ⇒ câu không khớp tiếng.
        : soKyTu / dai > 30 && soKyTu > 12 ? 'nhanh-qua'
          : (s.compression_ratio ?? 0) > 2.4 ? 'lap'
            : ns > 0.6 && lp < -0.5 ? 'khong-loi'
              : nghi && yeu ? 'mau-bia'
                // Nhạc / tiếng đều mà Whisper không chắc (không cần mẫu chữ).
                : (tyNhac >= 0.7 || (deu && lerTb < 0.08)) && !(p >= 0.85 && lp >= -0.25) ? 'nhac'
                  // Đoán mò: xác suất từ thấp, hoặc chuỗi chữ vô nghĩa (logprob rất âm).
                  : (lp < -0.8 && p < 0.35) || (lp < -1.5 && p < 0.5) || (chu.split(' ').length <= 2 && p < 0.15) ? 'tin-thap'
                    : giu.length && khongDau(giu[giu.length - 1].text) === chu && s.start - giu[giu.length - 1].end < 5 ? 'lap'
                      : null;
    if (lyDo) bo.push({ ...s, lyDo }); else giu.push(s);
  }
  // Lượt 2 — câu khớp mẫu nghi ngờ mà CHÍNH chữ đó đã bị bỏ ở chỗ khác trong cùng tệp vì bằng chứng âm thanh ⇒ Whisper
  // đang lặp một câu bịa thuộc lòng (đo 15/12: đuôi clip AI Code, ồn đều LER 0,22, Whisper chắc p≈0,97 — một mình nó
  // không đủ bằng chứng, nhưng 14 bản sao cùng chữ quanh đó đều rơi vào im / nhạc / nhanh-qua). Câu thật nói một lần,
  // hoặc nói lại trên tiếng có lời, thì không có "bản sao bị bỏ" ⇒ vẫn giữ.
  const chuBo = new Set(bo.filter((x) => x.lyDo !== 'tin-thap' && x.lyDo !== 'lap').map((x) => khongDau(x.text)));
  if (!chuBo.size) return { giu, bo };
  const giu2: T[] = [];
  for (const s of giu) {
    const chu = khongDau(s.text);
    if (chuBo.has(chu) && MAU_NGHI_BIA.some((r) => r.test(chu))) bo.push({ ...s, lyDo: 'mau-bia' }); else giu2.push(s);
  }
  bo.sort((x, y) => x.start - y.start);
  return { giu: giu2, bo };
}
