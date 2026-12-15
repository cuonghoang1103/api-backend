/**
 * CHẤM PHÁT ÂM (đợt I5 — video học tiếng Anh) — phần THUẦN, có test (`chamPhatAm.test.ts`).
 *
 * Người dùng có KỊCH BẢN (dán / lấy từ máy nhắc chữ) và một bản thu đọc kịch bản đó. Main chạy Whisper trên bản thu
 * (KHÔNG prompt, temperature 0 — xem `docs` trong báo cáo đo: đưa kịch bản làm prompt khiến Whisper "sửa hộ" từ đọc
 * sai thành đúng) và trả từng từ kèm mốc + xác suất. Ở đây:
 *
 *  1. Chuẩn hoá hai phía như nhau: chữ thường, bỏ dấu câu, "don't" → "do not", "100" → "one hundred", "1st" → "first".
 *  2. Căn hàng theo TỪ (quy hoạch động kiểu Levenshtein): khớp / thay / thiếu / chèn, cho phép GHÉP 2↔1
 *     ("Dockerfile" ↔ "Docker file"), thay bằng từ gần giống rẻ hơn (để "packages" cặp với "package", không với "that").
 *  3. Phân loại: từ kịch bản ĐÚNG / SAI (nghe ra từ khác) / THIẾU (bỏ sót) / NGHI (khớp nhưng Whisper không chắc,
 *     xác suất < NGUONG_NGHI); từ chèn thêm: NGẬP (ừm/uh/er…), LẶP (nói lại từ vừa nói), THỪA (từ khác).
 *  4. Điểm % theo câu và cả bài = (đúng + ½ nghi) / số từ kịch bản.
 *
 * GIỚI HẠN (nói rõ cho người dùng): Whisper là máy CHÉP LỜI, không phải máy chấm âm vị. Từ đọc lệch âm nhưng vẫn ra
 * một từ có nghĩa đúng ngữ cảnh (đo: "applee-kay-shun" ⇒ vẫn chép "application", p = 0,997) thì KHÔNG bắt được;
 * chỉ bắt được khi đọc thành TỪ KHÁC ("talk" → "walk", "computer" → "commuter"), bỏ từ, thêm từ, ngập ngừng.
 */

export interface TuAsr { a: number; b: number; w: string; p?: number }

export type LoaiTuKb = 'dung' | 'sai' | 'thieu' | 'nghi';
export type LoaiChen = 'ngap' | 'lap' | 'thua';

/** Một từ HIỂN THỊ của kịch bản (như người dùng viết) sau khi chấm. */
export interface TuCham {
  /** Chữ gốc trong kịch bản (giữ dấu câu). */
  goc: string;
  cau: number;
  loai: LoaiTuKb;
  /** Whisper nghe ra (khi sai / nghi). */
  nghe?: string;
  /** Giây trong bản thu (thiếu ⇒ khoảng giữa hai từ kề — bấm vẫn nghe được chỗ đó). */
  a?: number;
  b?: number;
  /** Xác suất thấp nhất của Whisper trên các từ ứng với từ này. */
  p?: number;
}

export interface ChenCham {
  /** Chèn SAU từ kịch bản thứ `sau` (chỉ số trong `tu`; −1 = trước từ đầu). */
  sau: number;
  w: string;
  loai: LoaiChen;
  a: number;
  b: number;
}

export interface CauCham {
  chu: string;
  diem: number;
  soTu: number;
  dung: number;
  sai: number;
  thieu: number;
  nghi: number;
  chen: number;
  a?: number;
  b?: number;
}

export interface KetQuaCham {
  diem: number;
  tongTu: number;
  dung: number;
  sai: number;
  thieu: number;
  nghi: number;
  ngap: number;
  lap: number;
  thua: number;
  tu: TuCham[];
  chen: ChenCham[];
  cau: CauCham[];
}

/** Xác suất từ của Whisper dưới ngưỡng này ⇒ "nghi" (đo: bản đọc đúng, mọi từ khớp ≥ 0,55). */
export const NGUONG_NGHI = 0.5;

export const TU_NGAP = new Set(['um', 'uh', 'umm', 'uhm', 'er', 'erm', 'ah', 'eh', 'hmm', 'hm', 'mm', 'mmm', 'uh-huh', 'oh']);

// ── Chuẩn hoá ────────────────────────────────────────────────────────────────

const SO_DEM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const CHUC = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const THU_TU: Record<string, string> = { one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth' };

/** Số nguyên 0..999 999 999 ⇒ chữ tiếng Anh ("one hundred twenty three", không "and"). */
export function soThanhChu(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n > 999_999_999) return String(n);
  if (n < 20) return SO_DEM[n];
  if (n < 100) return `${CHUC[Math.floor(n / 10)]}${n % 10 ? ` ${SO_DEM[n % 10]}` : ''}`;
  if (n < 1000) return `${SO_DEM[Math.floor(n / 100)]} hundred${n % 100 ? ` ${soThanhChu(n % 100)}` : ''}`;
  if (n < 1_000_000) return `${soThanhChu(Math.floor(n / 1000))} thousand${n % 1000 ? ` ${soThanhChu(n % 1000)}` : ''}`;
  return `${soThanhChu(Math.floor(n / 1_000_000))} million${n % 1_000_000 ? ` ${soThanhChu(n % 1_000_000)}` : ''}`;
}

function thuTu(n: number): string {
  const s = soThanhChu(n).split(' ');
  const cuoi = s[s.length - 1];
  s[s.length - 1] = THU_TU[cuoi] ?? (cuoi.endsWith('y') ? `${cuoi.slice(0, -1)}ieth` : `${cuoi}th`);
  return s.join(' ');
}

const RUT_GON: Record<string, string> = {
  "won't": 'will not', "can't": 'can not', cannot: 'can not', "shan't": 'shall not', "ain't": 'is not',
  "let's": 'let us', "i'm": 'i am', gonna: 'going to', wanna: 'want to', gotta: 'got to', ok: 'okay', alright: 'all right',
};

/**
 * Một từ (như viết / như Whisper chép) ⇒ các từ CHUẨN để so. '' bị bỏ (dấu gạch, ký hiệu đứng riêng).
 * "Don't" → ["do","not"], "100" → ["one","hundred"], "3rd" → ["third"], "Docker." → ["docker"], "-package" → ["package"].
 */
export function chuanTuEn(w: string): string[] {
  let s = w.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’‘`´]/g, "'");
  s = s.replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');
  if (!s) return [];
  if (/^\d{1,3}(,\d{3})+$/.test(s)) s = s.replace(/,/g, '');
  const tt = /^(\d+)(st|nd|rd|th)$/.exec(s);
  if (tt) return thuTu(Number(tt[1])).split(' ');
  if (/^\d+$/.test(s)) return soThanhChu(Number(s)).split(' ');
  if (/^\d+%$/.test(s)) return [...soThanhChu(Number(s.slice(0, -1))).split(' '), 'percent'];
  if (RUT_GON[s]) return RUT_GON[s].split(' ');
  // Gạch nối / gạch chéo giữa từ ⇒ tách ("docker-compose" ≈ "docker compose"; ghép 2↔1 lo trường hợp viết liền).
  if (/[-/]/.test(s)) return s.split(/[-/]+/).flatMap((x) => chuanTuEn(x));
  const m = /^([a-z]+)(n't|'re|'ve|'ll|'d|'m)$/.exec(s);
  if (m) {
    const duoi = { "n't": 'not', "'re": 'are', "'ve": 'have', "'ll": 'will', "'d": 'would', "'m": 'am' }[m[2]] as string;
    return [m[2] === "n't" && m[1] === 'ca' ? 'can' : m[1], duoi];
  }
  return [s.replace(/[^a-z0-9']/g, '')].filter(Boolean);
}

/** Chia kịch bản thành câu (dấu . ! ? … hoặc xuống dòng; không cắt "e.g.", "Mr.", "3.5"). */
export function chiaCauKichBan(chu: string): string[] {
  const ra: string[] = [];
  for (const doan of chu.replace(/\r/g, '').split(/\n+/)) {
    const t = doan.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, '').trim();
    if (!t) continue;
    let dau = 0;
    const re = /[.!?…]+["')\]]?(?=\s+|$)/g;
    let k: RegExpExecArray | null;
    while ((k = re.exec(t))) {
      const truoc = t.slice(dau, k.index).split(/\s+/).pop() ?? '';
      if (/^(?:e\.g|i\.e|mr|mrs|ms|dr|vs|etc|st|jr|sr)$/i.test(truoc.replace(/\.$/, ''))) continue;
      const het = k.index + k[0].length;
      const cau = t.slice(dau, het).trim();
      if (cau) ra.push(cau);
      dau = het;
    }
    const con = t.slice(dau).trim();
    if (con) ra.push(con);
  }
  return ra;
}

// ── Căn hàng ─────────────────────────────────────────────────────────────────

function lev(a: string, b: string): number {
  if (a === b) return 0;
  const d = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i += 1) {
    let truoc = d[0];
    d[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const tam = d[j];
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, truoc + (a[i - 1] === b[j - 1] ? 0 : 1));
      truoc = tam;
    }
  }
  return d[b.length];
}

/** Độ giống hai từ chuẩn 0..1 (1 − Levenshtein / độ dài dài hơn). */
export const giongNhau = (a: string, b: string): number => (a === b ? 1 : 1 - lev(a, b) / Math.max(a.length, b.length, 1));

export type BuocCan =
  | { k: 'khop'; s: number[]; h: number[] }
  | { k: 'thay'; s: number[]; h: number[] }
  | { k: 'thieu'; s: number[] }
  | { k: 'chen'; h: number[] };

const C_THIEU = 1;
const C_CHEN = 1;
const C_CHEN_NGAP = 0.4;

/**
 * Căn hàng hai dãy từ chuẩn `s` (kịch bản) và `h` (nghe được). Trả các bước theo thứ tự. Ghép 2↔1 chỉ khi viết liền
 * BẰNG ĐÚNG nhau ("docker"+"file" = "dockerfile"). O(n·m) — kịch bản 2 000 từ × 2 000 từ ≈ 4 triệu ô, vẫn nhanh.
 */
export function canHang(s: string[], h: string[]): BuocCan[] {
  const n = s.length;
  const m = h.length;
  const W = m + 1;
  const D = new Float64Array((n + 1) * W);
  const T = new Uint8Array((n + 1) * W); // 1 khớp/thay 1-1, 2 thiếu, 3 chèn, 4 S2:H1, 5 S1:H2
  const cChen = (j: number) => (TU_NGAP.has(h[j]) ? C_CHEN_NGAP : C_CHEN);
  const cThay = (a: string, b: string) => {
    if (a === b) return 0;
    if (TU_NGAP.has(b)) return 2.5; // đừng bao giờ coi "um" là từ kịch bản đọc sai
    // Gần giống rẻ ("talk"/"walk" 0,75), khác hẳn đắt gần bằng thiếu + chèn (1,8 < 2) ⇒ cặp đúng từ với nhau.
    return 0.4 + 1.4 * (1 - giongNhau(a, b));
  };
  for (let i = 1; i <= n; i += 1) { D[i * W] = i * C_THIEU; T[i * W] = 2; }
  for (let j = 1; j <= m; j += 1) { D[j] = D[j - 1] + cChen(j - 1); T[j] = 3; }
  for (let i = 1; i <= n; i += 1) {
    for (let j = 1; j <= m; j += 1) {
      let best = D[(i - 1) * W + (j - 1)] + cThay(s[i - 1], h[j - 1]);
      let tb = 1;
      const xoa = D[(i - 1) * W + j] + C_THIEU;
      if (xoa < best) { best = xoa; tb = 2; }
      const chen = D[i * W + (j - 1)] + cChen(j - 1);
      if (chen < best) { best = chen; tb = 3; }
      if (i >= 2 && s[i - 2] + s[i - 1] === h[j - 1]) { const v = D[(i - 2) * W + (j - 1)]; if (v < best) { best = v; tb = 4; } }
      if (j >= 2 && h[j - 2] + h[j - 1] === s[i - 1]) { const v = D[(i - 1) * W + (j - 2)]; if (v < best) { best = v; tb = 5; } }
      D[i * W + j] = best;
      T[i * W + j] = tb;
    }
  }
  const ra: BuocCan[] = [];
  let i = n;
  let j = m;
  while (i > 0 || j > 0) {
    const tb = T[i * W + j];
    if (tb === 1) { ra.push({ k: s[i - 1] === h[j - 1] ? 'khop' : 'thay', s: [i - 1], h: [j - 1] }); i -= 1; j -= 1; }
    else if (tb === 2) { ra.push({ k: 'thieu', s: [i - 1] }); i -= 1; }
    else if (tb === 3) { ra.push({ k: 'chen', h: [j - 1] }); j -= 1; }
    else if (tb === 4) { ra.push({ k: 'khop', s: [i - 2, i - 1], h: [j - 1] }); i -= 2; j -= 1; }
    else { ra.push({ k: 'khop', s: [i - 1], h: [j - 2, j - 1] }); i -= 1; j -= 2; }
  }
  return ra.reverse();
}

// ── Chấm ─────────────────────────────────────────────────────────────────────

/** Chữ Whisper chép để HIỂN THỊ (bỏ dấu câu dính đầu / cuối: "-package" → "package", "need." → "need"). */
const gon = (w: string): string => w.trim().replace(/^[^\p{L}\p{N}']+|[^\p{L}\p{N}']+$/gu, '') || w.trim();

interface TokKb { chuan: string; tu: number }
interface TokNghe { chuan: string; asr: number }

/**
 * Chấm bản thu so với kịch bản. `asr` = từ Whisper (giây trong bản thu, có `p` nếu có). Trả từng từ kịch bản đã
 * phân loại, các từ chèn thêm, điểm theo câu + cả bài.
 */
export function chamPhatAm(kichBan: string, asr: TuAsr[], nguongNghi = NGUONG_NGHI): KetQuaCham {
  const cau = chiaCauKichBan(kichBan);
  const tu: TuCham[] = [];
  const tokS: TokKb[] = [];
  cau.forEach((c, ci) => {
    for (const w of c.split(/\s+/).filter(Boolean)) {
      const ch = chuanTuEn(w);
      if (!ch.length) continue; // "—", "&"… không tính
      const k = tu.length;
      tu.push({ goc: w, cau: ci, loai: 'dung' });
      for (const x of ch) tokS.push({ chuan: x, tu: k });
    }
  });
  const tokH: TokNghe[] = [];
  asr.forEach((x, k) => { for (const c of chuanTuEn(x.w)) tokH.push({ chuan: c, asr: k }); });
  const buoc = canHang(tokS.map((x) => x.chuan), tokH.map((x) => x.chuan));

  // Gom kết quả từng token về từ hiển thị.
  const trangThai = tu.map(() => ({ khop: 0, thay: 0, thieu: 0, gop: false, nghe: [] as number[] }));
  const chen: ChenCham[] = [];
  let tuTruoc = -1;
  for (const b of buoc) {
    if (b.k === 'chen') {
      for (const j of b.h) {
        const x = asr[tokH[j].asr];
        const w = tokH[j].chuan;
        // Lặp = nói lại từ kề (căn hàng có thể khớp lần nói THỨ HAI, nên xét cả từ trước lẫn từ sau).
        const lap = (j > 0 && tokH[j - 1].chuan === w) || (j + 1 < tokH.length && tokH[j + 1].chuan === w);
        const loai: LoaiChen = TU_NGAP.has(w) ? 'ngap' : lap ? 'lap' : 'thua';
        // Một từ ASR tách nhiều token (vd. "100") chỉ ghi một lần.
        if (chen.length && chen[chen.length - 1].a === x.a && chen[chen.length - 1].w === x.w.trim()) continue;
        chen.push({ sau: tuTruoc, w: x.w.trim(), loai, a: x.a, b: x.b });
      }
      continue;
    }
    const cacTu = [...new Set(b.s.map((i) => tokS[i].tu))];
    for (const k of cacTu) {
      const st = trangThai[k];
      if (b.k === 'khop') { st.khop += 1; if (b.h.length > 1) st.gop = true; }
      else if (b.k === 'thay') st.thay += 1;
      else st.thieu += 1;
      if (b.k !== 'thieu') for (const j of b.h) if (!st.nghe.includes(tokH[j].asr)) st.nghe.push(tokH[j].asr);
      tuTruoc = Math.max(tuTruoc, k);
    }
  }
  tu.forEach((t, k) => {
    const st = trangThai[k];
    const nghe = st.nghe.map((i) => asr[i]);
    if (nghe.length) {
      t.a = Math.min(...nghe.map((x) => x.a));
      t.b = Math.max(...nghe.map((x) => x.b));
      const ps = nghe.map((x) => x.p).filter((p): p is number => typeof p === 'number');
      // Từ ghép Whisper tách đôi ("Docker" + "file"): xác suất thấp phản ánh chỗ NGẮT TỪ, không phải phát âm ⇒ lấy trung bình.
      if (ps.length) t.p = Math.round((st.gop ? ps.reduce((x, y) => x + y, 0) / ps.length : Math.min(...ps)) * 1000) / 1000;
    }
    if (st.thay) { t.loai = 'sai'; t.nghe = nghe.map((x) => gon(x.w)).join(' '); }
    else if (st.thieu && !st.khop) t.loai = 'thieu';
    else if (st.thieu) { t.loai = 'sai'; t.nghe = nghe.map((x) => gon(x.w)).join(' ') || '(thiếu một phần)'; }
    else if (typeof t.p === 'number' && t.p < nguongNghi) { t.loai = 'nghi'; t.nghe = nghe.map((x) => gon(x.w)).join(' '); }
  });
  // Từ thiếu: lấy khoảng giữa hai từ kề có mốc (bấm vẫn nghe được chỗ đáng lẽ phải nói).
  tu.forEach((t, k) => {
    if (t.a !== undefined) return;
    let p = k - 1;
    while (p >= 0 && tu[p].b === undefined) p -= 1;
    let q = k + 1;
    while (q < tu.length && tu[q].a === undefined) q += 1;
    const a = p >= 0 ? tu[p].b! : q < tu.length ? Math.max(0, tu[q].a! - 0.6) : undefined;
    const b = q < tu.length ? tu[q].a! : p >= 0 ? tu[p].b! + 0.6 : undefined;
    if (a !== undefined && b !== undefined) { t.a = Math.min(a, b); t.b = Math.max(a, b); }
  });

  const diemCua = (ds: TuCham[]) => {
    if (!ds.length) return 0;
    const d = ds.filter((x) => x.loai === 'dung').length + 0.5 * ds.filter((x) => x.loai === 'nghi').length;
    return Math.round((d / ds.length) * 100);
  };
  const chenCuaCau = (ci: number) => chen.filter((c) => {
    const k = c.sau >= 0 ? c.sau : 0;
    return tu[k]?.cau === ci;
  }).length;
  const dsCau: CauCham[] = cau.map((chu, ci) => {
    const ds = tu.filter((x) => x.cau === ci);
    const coMoc = ds.filter((x) => x.a !== undefined);
    return {
      chu, diem: diemCua(ds), soTu: ds.length,
      dung: ds.filter((x) => x.loai === 'dung').length, sai: ds.filter((x) => x.loai === 'sai').length,
      thieu: ds.filter((x) => x.loai === 'thieu').length, nghi: ds.filter((x) => x.loai === 'nghi').length, chen: chenCuaCau(ci),
      ...(coMoc.length ? { a: Math.min(...coMoc.map((x) => x.a!)), b: Math.max(...coMoc.map((x) => x.b!)) } : {}),
    };
  });
  return {
    diem: diemCua(tu), tongTu: tu.length,
    dung: tu.filter((x) => x.loai === 'dung').length, sai: tu.filter((x) => x.loai === 'sai').length,
    thieu: tu.filter((x) => x.loai === 'thieu').length, nghi: tu.filter((x) => x.loai === 'nghi').length,
    ngap: chen.filter((x) => x.loai === 'ngap').length, lap: chen.filter((x) => x.loai === 'lap').length, thua: chen.filter((x) => x.loai === 'thua').length,
    tu, chen, cau: dsCau,
  };
}

/** Tóm tắt ngắn cho Trợ lý / thông báo: điểm + các từ cần luyện. */
export function tomTatCham(k: KetQuaCham, toiDa = 20): { diem: number; tongTu: number; canLuyen: string[]; chenThem: string[]; theoCau: Array<{ chu: string; diem: number }> } {
  const tg = (x?: number) => (x === undefined ? '?' : `${Math.floor(x / 60)}:${(x % 60).toFixed(1).padStart(4, '0')}`);
  return {
    diem: k.diem,
    tongTu: k.tongTu,
    canLuyen: k.tu.filter((x) => x.loai !== 'dung').slice(0, toiDa).map((x) => `${tg(x.a)} "${x.goc}" ${x.loai === 'thieu' ? 'bỏ sót' : x.loai === 'sai' ? `nghe thành "${x.nghe}"` : `chưa rõ (Whisper ${Math.round((x.p ?? 0) * 100)}%)`}`),
    chenThem: k.chen.slice(0, toiDa).map((x) => `${tg(x.a)} "${x.w}" (${x.loai === 'ngap' ? 'ngập ngừng' : x.loai === 'lap' ? 'lặp lại' : 'thừa'})`),
    theoCau: k.cau.map((c) => ({ chu: c.chu, diem: c.diem })),
  };
}
