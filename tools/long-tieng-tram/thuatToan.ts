/**
 * Trạm CT Lồng Tiếng — phần THUẦN (không đụng tệp/mạng/tiến trình) để test được: tách đoạn Whisper dài, gộp câu, tách câu Việt dài
 * trước khi đọc, chấm điểm bản đọc (so chữ Whisper nghe lại), kiểm độ dài khả nghi, và KẾ HOẠCH thời gian (nhịp cho-giong / tang-toc).
 *   Test: npx tsx --test tools/long-tieng-tram/thuatToan.test.ts
 */

// ─── Đoạn lời gốc (Whisper) ────────────────────────────────────────────────

export interface Tu { a: number; b: number; t: string }
export interface Doan { a: number; b: number; t: string; w?: Tu[] }
export interface Cau { i: number; a: number; b: number; src: string }

/** Dấu kết thúc câu/vế (Trung + Anh + Việt). */
const DAU_CAU = /[。！？.!?；;：:…]["'”’)）\]]*$/u;
const DAU_PHAY = /[，,、]["'”’)）\]]*$/u;
const noi = (lang: string, a: string, b: string) => (lang === 'zh' ? a + b : `${a} ${b}`).replace(/\s+/g, ' ').trim();

/**
 * Đoạn Whisper dài hơn `tran` giây ⇒ tách. LỖI THẬT 18/11: Whisper trả MỘT đoạn 23,5 s ⇒ câu dịch 314 ký tự ⇒ F5 đọc vỡ giọng.
 * Có mốc từng từ: cắt sau từ mang dấu câu khi đoạn đã ≥ 2,5 s; chạm trần mà chưa gặp dấu ⇒ cắt ở dấu câu gần nhất, không có thì ở
 * khoảng lặng giữa hai từ dài nhất. Không có mốc từ: tách chữ theo dấu câu, chia thời gian theo số ký tự.
 */
export function tachDoanDai(d: Doan, lang: string, tran = 8): Doan[] {
  if (d.b - d.a <= tran) return [{ a: d.a, b: d.b, t: d.t }];
  const w = (d.w ?? []).filter((x) => x.t.trim());
  if (w.length >= 2) {
    const ra: Doan[] = [];
    let cur: Tu[] = [];
    const xa = (ds: Tu[]) => { if (ds.length) ra.push({ a: ds[0]!.a, b: ds.at(-1)!.b, t: ds.map((x) => x.t).join(lang === 'zh' ? '' : ' ').replace(/\s+/g, ' ').trim() }); };
    for (const x of w) {
      if (cur.length && x.b - cur[0]!.a > tran) {
        // chọn chỗ cắt trong `cur`
        let k = -1;
        for (let j = cur.length - 1; j >= 0; j--) if ((DAU_CAU.test(cur[j]!.t.trim()) || DAU_PHAY.test(cur[j]!.t.trim())) && cur[j]!.b - cur[0]!.a >= 1.5) { k = j; break; }
        if (k < 0) {
          let gap = -1;
          for (let j = Math.floor(cur.length / 3); j < cur.length - 1; j++) { const g = cur[j + 1]!.a - cur[j]!.b; if (g > gap) { gap = g; k = j; } }
          if (k < 0) k = cur.length - 1;
        }
        xa(cur.slice(0, k + 1));
        cur = cur.slice(k + 1);
      }
      cur.push(x);
      if (DAU_CAU.test(x.t.trim()) && x.b - cur[0]!.a >= 2.5) { xa(cur); cur = []; }
    }
    xa(cur);
    return ra;
  }
  // Không mốc từ: tách theo dấu câu rồi dồn thành mẩu ≤ tran giây (thời gian chia theo số ký tự).
  const manh = d.t.split(/(?<=[。！？.!?；;，,、])/u).map((s) => s.trim()).filter(Boolean);
  if (manh.length < 2) {
    const n = Math.ceil((d.b - d.a) / tran), buoc = Math.ceil(d.t.length / n);
    manh.splice(0, manh.length, ...Array.from({ length: n }, (_, i) => d.t.slice(i * buoc, (i + 1) * buoc)).filter(Boolean));
  }
  const tong = manh.reduce((s, x) => s + x.length, 0) || 1;
  const giayMoiKyTu = (d.b - d.a) / tong;
  const ra: Doan[] = [];
  let a = d.a, cur = '', dai = 0;
  for (const m of manh) {
    if (cur && (dai + m.length) * giayMoiKyTu > tran) { const b = a + dai * giayMoiKyTu; ra.push({ a, b, t: cur }); a = b; cur = ''; dai = 0; }
    cur = cur ? noi(lang, cur, m) : m; dai += m.length;
  }
  if (cur) ra.push({ a, b: d.b, t: cur });
  return ra;
}

/** Dấu HẾT CÂU thật (không tính ; : — sau chúng câu còn tiếp). */
const HET_CAU = /[。！？.!?…]["'”’)）\]]*$/u;
/** Trần độ dài một câu (giây nguồn). Câu Việt dài đã có `tachCauViet` chia mẩu ≤ 130 ký tự trước khi đọc nên không cần trần 8 s nữa. */
export const TRAN_CAU = 15;
/** Người nói ngừng lâu hơn mức này ⇒ coi như hết ý, đóng câu dù chưa gặp dấu. */
export const KHE_NGAT_CAU = 0.8;

/**
 * Gom lời gốc thành CÂU TRỌN theo dấu câu + khoảng lặng (15/12/2026).
 *
 * LỖI THẬT 14/12 ("Docker in 100 Seconds"): bản cũ gộp theo ĐOẠN của Whisper với trần 8 s. Whisper ngắt đoạn theo hơi thở chứ
 * không theo câu ("…but he has an" | "entirely different system. The problem…") ⇒ 19/24 đoạn bị cắt GIỮA câu: giọng Việt xuống
 * giọng rồi ngừng giữa câu, có chỗ lặng 2 s giữa câu (đoạn nguồn 5,4 s mà câu Việt chỉ 3 s).
 *
 * Nay: đơn vị nhỏ nhất là TỪ (có mốc từng từ) — đoạn không có mốc từ thì tách chữ ở dấu hết câu, chia giờ theo số ký tự. Đóng câu
 * khi đơn vị kết bằng . ? ! … (và đơn vị sau không bắt đầu bằng chữ thường: tránh "U.S. army", "e.g. this") hoặc khi khe lặng tới
 * đơn vị sau ≥ 0,8 s. Câu dài hơn `tran` giây mới bị chia, ở dấu câu/phẩy/khe lặng (tachDoanDai).
 */
export function gopCau(doan: Doan[], lang: string, tran = TRAN_CAU): Cau[] {
  const dv: Tu[] = [];
  for (const d of doan) {
    const w = (d.w ?? []).filter((x) => x.t.trim());
    if (w.length >= 2) { for (const x of w) dv.push({ a: x.a, b: x.b, t: x.t.trim() }); continue; }
    const chu = d.t.trim();
    if (!chu) continue;
    const manh = chu.split(/(?<=[。！？.!?…]["'”’)）\]]*)(?=\s|$|[^\s.!?…"'”’)）\]])/u).map((x) => x.trim()).filter(Boolean);
    const tong = manh.reduce((n, x) => n + x.length, 0) || 1;
    let a = d.a;
    manh.forEach((m, k) => { const b = k === manh.length - 1 ? d.b : a + ((d.b - d.a) * m.length) / tong; dv.push({ a, b, t: m }); a = b; });
  }
  const ra: Cau[] = [];
  const xa = (ds: Tu[]) => {
    if (!ds.length) return;
    const ca: Doan = { a: ds[0]!.a, b: ds.at(-1)!.b, t: ds.map((x) => x.t).join(lang === 'zh' ? '' : ' ').replace(/\s+/g, ' ').trim(), w: ds };
    for (const m of tachDoanDai(ca, lang, tran)) if (m.t.trim()) ra.push({ i: ra.length, a: m.a, b: m.b, src: m.t.trim() });
  };
  let cur: Tu[] = [];
  dv.forEach((x, k) => {
    cur.push(x);
    const sau = dv[k + 1];
    const hetCau = HET_CAU.test(x.t) && (!sau || !/^\p{Ll}/u.test(sau.t));
    if (!sau || hetCau || sau.a - x.b >= KHE_NGAT_CAU) { xa(cur); cur = []; }
  });
  return ra;
}

/** Số câu KHÔNG kết bằng dấu hết câu (đo "cắt giữa câu") — dùng cho test + báo cáo. */
export const soCatGiuaCau = (ds: ReadonlyArray<string>) => ds.filter((t) => !HET_CAU.test(t.trim())).length;

/** Khe thời gian của câu i (tới đầu câu sau, chừa 0,15 s), tối thiểu 0,8 s — như bản mẫu. */
export const kheCau = (caus: Cau[], i: number, tongDai: number) => Math.max(0.8, (caus[i + 1]?.a ?? tongDai) - caus[i]!.a - 0.15);

/** Ký tự / giây khe dùng làm "toiDa" cho bản dịch. Bản mẫu 15 ⇒ câu Việt dài hơn khe trung vị 1,07× ⇒ hạ 13. */
export const KY_TU_MOI_GIAY = 13;

// ─── Tách câu Việt dài trước khi đọc ───────────────────────────────────────

export interface Manh { t: string; nghi: number }
/** Lặng ghép giữa hai mẩu — "nhịp C" của video bài giảng (lam-giong.mts): sau . ? ! : ; ⇒ 0,4 s, sau dấu phẩy ⇒ 0,18 s. */
export const NGHI_CAU = 0.38, NGHI_CHAM_PHAY = 0.2, NGHI_PHAY = 0.18, NGHI_KHAC = 0.12;
const DONG = `["'”’)\\]]*$`;
const RE_HET = new RegExp(`[.?!…]${DONG}`, 'u'), RE_CP = new RegExp(`[;:]${DONG}`, 'u'), RE_PHAY = new RegExp(`[,—–-]${DONG}`, 'u');
/** Nghỉ theo dấu câu tiếng Việt: hết câu 0,38 s · chấm phẩy / hai chấm 0,2 s · phẩy 0,18 s (15/12/2026: trước đó `; :` nghỉ như hết câu). */
const nghiSau = (s: string) => (RE_HET.test(s.trim()) ? NGHI_CAU : RE_CP.test(s.trim()) ? NGHI_CHAM_PHAY : RE_PHAY.test(s.trim()) ? NGHI_PHAY : NGHI_KHAC);

// ─── Nhịp nghỉ GIỮA các câu theo ngữ pháp tiếng Việt (15/12/2026) ──────────
/**
 * Trước 15/12 hai câu liền nhau chỉ cách 0,12–0,15 s bất kể dấu câu (đo bản Docker 14/12: 4/4 chỗ hết câu nghỉ < 200 ms, 18/24 câu bị
 * đọc nhanh) ⇒ nghe "nói liền một hơi theo nhịp video gốc". Nay nghỉ tính từ CUỐI giọng câu trước tới ĐẦU giọng câu sau:
 */
export const NHIP = {
  /** Sau câu trọn (. ? ! …). */ hetCau: 0.38,
  /** Câu bị ngắt ở dấu phẩy / chấm phẩy / không dấu (câu quá dài phải tách). */ phay: 0.2,
  /** Sàn của khoảng nghỉ khi thiếu chỗ: hết câu 0,3 s · phẩy 0,14 s. */ nghiSan: 0.3, phaySan: 0.14,
  /** Chuyển đoạn / chuyển ý: người nói gốc ngừng ≥ `kheChuyenY` giây sau câu trọn. */ chuyenY: 0.6, kheChuyenY: 1.2,
  /** Câu được phép bắt đầu trễ tối đa bao nhiêu giây so với hình của nó khi "lấn" sang chỗ trống phía sau. */ treToiDa: 0.8,
  /** Chiếu chậm hình tối đa 8 %. */ gianHinh: 1.08,
  /** Tăng tốc giọng — biện pháp CUỐI, tối đa 1,12×. */ tocGiong: 1.12,
  /** Dải tốc độ đọc đều mong muốn (âm tiết / giây). */ amTietThap: 4.5, amTietCao: 5.5,
} as const;

/** Khoảng nghỉ sau một câu Việt; `kheGocSau` = người nói gốc ngừng bao lâu sau câu này (giây nguồn). */
export function nghiSauCau(vi: string, kheGocSau = 0): number {
  if (!RE_HET.test(vi.trim())) return NHIP.phay;
  return kheGocSau >= NHIP.kheChuyenY ? NHIP.chuyenY : NHIP.hetCau;
}

/** Số âm tiết tiếng Việt ≈ số tiếng cách nhau bởi dấu cách (số viết bằng chữ số tính theo từng chữ số). */
export const demAmTiet = (s: string) => chuan(s).split(' ').filter(Boolean).reduce((n, w) => n + (/^\d+$/.test(w) ? Math.min(6, w.length) : 1), 0);

/** Tốc độ đọc trung vị của giọng (âm tiết / giây, kể cả nghỉ trong câu) — đo bản 14/12: cuong8 ở `toc 0.95` ≈ 3,1–3,3. */
export const AM_TIET_GIAY_GIONG = 3.2;
/** Ký tự trung bình cho một âm tiết Việt kể cả dấu cách. */
export const KY_TU_MOI_AM_TIET = 4.4;

/**
 * Ngân sách cho bản dịch của một câu: khe hình (giây) TRỪ khoảng nghỉ sau câu, đổi ra âm tiết theo tốc độ đọc của giọng.
 * `gon` < 1 = lượt dịch lại "gọn hơn" (siết thêm).
 */
export function nganSachDich(khe: number, nghi: number, tocGiong = AM_TIET_GIAY_GIONG, gon = 1): { giay: number; amTiet: number; toiDa: number } {
  const giay = Math.max(0.6, khe - nghi);
  const amTiet = Math.max(2, Math.floor(giay * tocGiong * gon));
  return { giay: +giay.toFixed(1), amTiet, toiDa: Math.round(amTiet * KY_TU_MOI_AM_TIET) };
}

/**
 * (a) của thứ tự xử lý: câu Việt nào DỰ ĐOÁN đọc không vừa khe (kể cả phần nghỉ) ⇒ xin dịch lại gọn hơn, TRƯỚC khi đọc.
 * Trả danh sách { i, amTiet (trần mới), toiDa }. Chỉ gọi những câu vượt > `nguong` (mặc định 8 %).
 */
export function canDichGon(caus: ReadonlyArray<Cau & { vi?: string }>, tongDai: number, tocGiong = AM_TIET_GIAY_GIONG, nguong = 1.08): Array<{ i: number; coAmTiet: number; amTiet: number; toiDa: number; giay: number }> {
  const ra: Array<{ i: number; coAmTiet: number; amTiet: number; toiDa: number; giay: number }> = [];
  caus.forEach((c, k) => {
    if (!c.vi) return;
    const sau = caus[k + 1]?.a ?? tongDai;
    const ns = nganSachDich(sau - c.a, nghiSauCau(c.vi, sau - c.b), tocGiong);
    const co = demAmTiet(c.vi);
    if (co > ns.amTiet * nguong) ra.push({ i: c.i, coAmTiet: co, amTiet: ns.amTiet, toiDa: ns.toiDa, giay: ns.giay });
  });
  return ra;
}

export interface SoDoNhip { soRanhCau: number; ranhCauNghiDuoi200: number; nghiCauTrungVi: number; amTietGiay: { p10: number; p50: number; p90: number; trongDai: number; tong: number }; soTangToc: number; tempoLonNhat: number }
/**
 * Đo nhịp một bản lồng: `cau[k]` = { a, b (mốc giọng trong bản ra), vi, tempo? }. Ranh giới câu = sau câu kết bằng . ? ! …
 * Tốc độ đọc = âm tiết / (b − a) (kể cả nghỉ trong câu). `trongDai` = số câu có tốc độ trong ±15 % quanh trung vị (đều hay không).
 */
export function doNhip(cau: ReadonlyArray<{ a: number; b: number; vi: string; tempo?: number }>): SoDoNhip {
  const nghi: number[] = [];
  for (let k = 0; k + 1 < cau.length; k++) if (RE_HET.test(cau[k]!.vi.trim())) nghi.push(cau[k + 1]!.a - cau[k]!.b);
  const toc = cau.filter((c) => c.b - c.a > 0.3 && demAmTiet(c.vi) >= 4).map((c) => demAmTiet(c.vi) / (c.b - c.a)).sort((x, y) => x - y);
  const q = (x: number[], p: number) => (x.length ? x[Math.min(x.length - 1, Math.floor(x.length * p))]! : 0);
  const sx = [...nghi].sort((x, y) => x - y);
  const p50 = q(toc, 0.5);
  const r2 = (x: number) => +x.toFixed(2);
  return {
    soRanhCau: nghi.length, ranhCauNghiDuoi200: nghi.filter((x) => x < 0.2 - 1e-3).length, nghiCauTrungVi: r2(q(sx, 0.5)),
    amTietGiay: { p10: r2(q(toc, 0.1)), p50: r2(p50), p90: r2(q(toc, 0.9)), trongDai: toc.filter((x) => Math.abs(x - p50) <= p50 * 0.15).length, tong: toc.length },
    soTangToc: cau.filter((c) => (c.tempo ?? 1) > 1.0005).length, tempoLonNhat: r2(Math.max(1, ...cau.map((c) => c.tempo ?? 1))),
  };
}

function donMau(manh: string[], tran: number): string[] {
  const ra: string[] = [];
  let cur = '';
  for (const m of manh) {
    if (cur && (cur + ' ' + m).length > tran) { ra.push(cur); cur = m; } else cur = cur ? `${cur} ${m}` : m;
  }
  if (cur) ra.push(cur);
  return ra;
}

/**
 * Câu Việt > `tran` ký tự ⇒ các mẩu ≤ tran, tách ở ranh câu/vế (. ? ! ; :) trước, rồi dấu phẩy, cuối cùng ở dấu cách gần giữa.
 * F5 đọc câu dài (đo 18/11: 314 ký tự) thì vỡ giọng; câu ≤ 130 ký tự (trung vị lượt chạy thử 109) đọc ổn.
 * `nghi` = lặng chèn SAU mẩu đó khi ghép (mẩu cuối = 0).
 */
export function tachCauViet(s: string, tran = 130): Manh[] {
  const sach = s.replace(/\s+/g, ' ').trim();
  if (!sach) return [];
  if (sach.length <= tran) return [{ t: sach, nghi: 0 }];
  const tachTheo = (x: string, re: RegExp) => x.split(re).map((y) => y.trim()).filter(Boolean);
  let mau: string[] = [];
  for (const cau of donMau(tachTheo(sach, /(?<=[.?!;:…])\s+/u), tran)) {
    if (cau.length <= tran) { mau.push(cau); continue; }
    for (const ve of donMau(tachTheo(cau, /(?<=,)\s+/u), tran)) {
      if (ve.length <= tran) { mau.push(ve); continue; }
      // không dấu nào: cắt ở dấu cách gần giữa, lặp tới khi vừa
      let con = ve;
      while (con.length > tran) {
        const giua = Math.floor(Math.min(con.length / 2, tran));
        let k = con.lastIndexOf(' ', giua);
        if (k < tran / 3) k = con.indexOf(' ', giua);
        if (k <= 0) k = tran;
        mau.push(con.slice(0, k).trim()); con = con.slice(k).trim();
      }
      if (con) mau.push(con);
    }
  }
  mau = mau.filter(Boolean);
  return mau.map((t, i) => ({ t, nghi: i === mau.length - 1 ? 0 : nghiSau(t) }));
}

// ─── Chấm bản đọc ──────────────────────────────────────────────────────────

/** Chuẩn hoá để so: chữ thường, NFC, bỏ dấu câu, gộp khoảng trắng. */
export const chuan = (s: string) => s.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();

/** Tỉ lệ ký tự chung theo LCS (như `khop` của lam-giong.mts). */
export function lcsTiLe(x: string, y: string): number {
  if (!x || !y) return 0;
  const m = x.length, n = y.length;
  let prev = new Uint16Array(n + 1), cur = new Uint16Array(n + 1);
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) cur[j] = x[i - 1] === y[j - 1] ? prev[j - 1]! + 1 : Math.max(prev[j]!, cur[j - 1]!);
    [prev, cur] = [cur, prev];
  }
  return (2 * prev[n]!) / (m + n);
}

/**
 * Điểm khớp 0..1 giữa chữ Whisper nghe lại và câu định đọc. Khoan dung với số/từ tiếng Anh: so thêm bản BỎ dấu cách ("use state" ≈
 * useState, "package json" ≈ package.json) và bản đã đổi số sang chữ (`docSo`, vd docSoTrongChu của phienAmBai) — lấy điểm cao nhất.
 */
export function diemKhop(nghe: string, mucTieu: string[], docSo?: (s: string) => string): number {
  const ung = [nghe, ...(docSo ? [docSo(nghe)] : [])].map(chuan);
  const muc = mucTieu.flatMap((m) => [m, ...(docSo ? [docSo(m)] : [])]).map(chuan).filter(Boolean);
  let best = 0;
  for (const a of ung) for (const b of muc) {
    best = Math.max(best, lcsTiLe(a, b), lcsTiLe(a.replace(/\s/g, ''), b.replace(/\s/g, '')));
    if (best >= 0.999) return 1;
  }
  return best;
}

/** Số "từ" (âm tiết Việt / từ Latin) của câu — để ước độ dài đọc. */
export const demTu = (s: string) => chuan(s).split(' ').filter(Boolean).length;
/** Nhịp giọng cuong8 ~0,39 s/âm tiết ở tốc độ 0,95 (đo 16/11, lam-giong.mts). */
export const GIAY_MOI_TU = 0.39;
export const NGUONG_DIEM = 0.85;

/** Độ dài bản đọc khả nghi: < 0,25 s/từ (nuốt chữ) hoặc > 3× kỳ vọng (lải nhải/lặng dài). */
export function doDaiKhaNghi(giay: number, text: string): string | null {
  const n = Math.max(1, demTu(text));
  if (giay < 0.25 * n) return `ngắn bất thường (${giay.toFixed(2)} s cho ${n} từ)`;
  if (giay > 3 * GIAY_MOI_TU * n + 1) return `dài bất thường (${giay.toFixed(2)} s cho ${n} từ)`;
  return null;
}

export interface BanDoc { seed: number; diem: number; giay: number; khaNghi: string | null }
/** Bản A tốt hơn bản B? Độ dài hợp lý thắng trước, rồi điểm cao hơn. */
export const totHon = (a: BanDoc, b: BanDoc | undefined) => !b || (!a.khaNghi && !!b.khaNghi) || (!!a.khaNghi === !!b.khaNghi && a.diem > b.diem);
export const datChuan = (b: BanDoc | undefined) => !!b && !b.khaNghi && b.diem >= NGUONG_DIEM;

// ─── Kế hoạch thời gian ────────────────────────────────────────────────────

/** Đoạn nguồn [a,b) chiếu chậm f lần (≤ 2) rồi giữ khung cuối g giây. */
export interface CuaSo { a: number; b: number; f: number; g: number }
export type ChienLuoc = 'vua' | 'lan' | 'gian-hinh' | 'nghi-san' | 'tang-toc' | 'giu-khung';
/** `nghi` = nghỉ sau câu (tới đầu giọng câu sau, tối thiểu); `tre` = bắt đầu trễ so với hình của câu; `chienLuoc` = đã làm gì cho vừa. */
export interface DatCau { i: number; batDau: number; tempo: number; giay: number; nghi?: number; tre?: number; chienLuoc?: ChienLuoc[] }
export interface KeHoach { dat: DatCau[]; cuaSo: CuaSo[]; tongRa: number; soDocNhanh: number; soTre: number; giayKeoDai: number }

/** Thời điểm nguồn t ⇒ thời điểm trong video ra (sau khi kéo dài các cửa sổ). */
export function banDo(cuaSo: CuaSo[], t: number): number {
  let them = 0;
  for (const w of cuaSo) {
    if (t >= w.b) them += (w.b - w.a) * (w.f - 1) + w.g;
    else if (t > w.a) them += (t - w.a) * (w.f - 1);
  }
  return t + them;
}

const lamTronKhung = (t: number, fps: number) => Math.round(t * fps) / fps;

/**
 * Đặt từng câu Việt (độ dài `giay[i]` đã đọc) lên dòng thời gian.
 *  - `tang-toc` (bản mẫu): đọc nhanh tới 1,3× cho vừa khe; dài nữa thì trễ dồn sang câu sau. Video giữ nguyên.
 *  - `cho-giong`: nghỉ sau mỗi câu theo NGỮ PHÁP (`nghiSauCau`), tính từ cuối giọng câu trước; thiếu chỗ thì KHÔNG nén lời trước:
 *    lấn chỗ trống của câu kế (trễ ≤ 0,8 s) → chiếu chậm hình ≤ 8 % → rút nghỉ về sàn 0,3 s → tăng tốc giọng ≤ 1,12× → giữ khung cuối. Ghi `chienLuoc` từng câu.
 *    Mốc cửa sổ làm tròn theo khung hình (fps) để ghép từng đoạn không trôi.
 */
export function lapKeHoach(caus: Array<Cau & { vi?: string }>, giay: number[], tongDai: number, nhip: 'cho-giong' | 'tang-toc', fps = 30): KeHoach {
  const cuaSo: CuaSo[] = [];
  const dat: DatCau[] = [];
  let con = 0, soDocNhanh = 0, soTre = 0;
  const TRAN = nhip === 'tang-toc' ? 1.3 : 1.08;
  for (let i = 0; i < caus.length; i++) {
    const c = caus[i]!;
    const d = giay[i] ?? 0;
    if (d <= 0) continue;
    if (nhip === 'tang-toc') {
      const k = kheCau(caus, i, tongDai);
      const tempo = d > k ? Math.min(TRAN, d / k) : 1;
      if (tempo > 1) soDocNhanh++;
      const bd = Math.max(c.a, con);
      if (bd > c.a + 0.05) soTre++;
      dat.push({ i: c.i, batDau: bd, tempo, giay: d / tempo });
      con = bd + d / tempo + 0.12;
      continue;
    }
    // ── cho-giong (15/12/2026): nghỉ theo ngữ pháp; thiếu chỗ ⇒ lấn chỗ trống → giãn hình ≤ 8 % → tăng tốc ≤ 1,12× → giữ khung.
    const sau = caus[i + 1]?.a ?? tongDai;
    let nghi = i === caus.length - 1 ? 0.3 : nghiSauCau(c.vi ?? c.src, sau - c.b);
    const moc = banDo(cuaSo, c.a);
    const batDau = Math.max(moc, con);
    const tre = batDau - moc;
    let thieu = batDau + d + nghi - banDo(cuaSo, sau);
    const cl: ChienLuoc[] = [];
    let tempo = 1;
    if (thieu > 0.02) {
      // (b) lấn sang chỗ trống của (tối đa 3) câu kế: câu kế bắt đầu trễ nhưng vẫn vừa khe của nó.
      let du = 0;
      for (let j = i + 1; j <= i + 3 && j < caus.length; j++) {
        const dj = giay[j] ?? 0;
        const sj = caus[j + 1]?.a ?? tongDai;
        du += Math.max(0, sj - caus[j]!.a - dj - (dj > 0 ? nghiSauCau(caus[j]!.vi ?? caus[j]!.src, sj - caus[j]!.b) : 0));
      }
      const lan = Math.min(thieu, du, NHIP.treToiDa);
      if (lan > 0.02) { cl.push('lan'); thieu -= lan; }
    }
    let them = 0, giu = 0;
    const a = lamTronKhung(c.a, fps);
    const b = Math.max(lamTronKhung(sau, fps), a + 1 / fps);
    const L = b - a;
    if (thieu > 0.02) {
      // (c) chiếu chậm hình của câu, tối đa 8 %
      them = Math.floor(Math.min(thieu + 1 / fps, L * (NHIP.gianHinh - 1)) * fps) / fps;
      if (them >= 1 / fps - 1e-9) { cl.push('gian-hinh'); thieu -= them; } else them = 0;
    }
    if (thieu > 0.02 && nghi > NHIP.nghiSan) {
      // (c') rút khoảng nghỉ về mức sàn (vẫn trong dải 300–450 ms / 120–220 ms) trước khi đụng tới tốc độ giọng
      const san = nghi >= NHIP.hetCau ? NHIP.nghiSan : Math.min(nghi, NHIP.phaySan);
      const rut = Math.min(thieu, nghi - san);
      if (rut > 0.01) { nghi -= rut; thieu -= rut; cl.push('nghi-san'); }
    }
    if (thieu > 0.02) {
      // (d) tăng tốc giọng, tối đa 1,12×
      tempo = Math.min(NHIP.tocGiong, d / Math.max(0.2, d - thieu));
      thieu -= d - d / tempo;
      cl.push('tang-toc'); soDocNhanh++;
    }
    if (thieu > 0.04) {
      // (e) vẫn thiếu (bản dịch quá dài so với khe): giữ khung cuối — không để hai câu đè nhau.
      giu = Math.ceil(thieu * fps) / fps;
      cl.push('giu-khung');
    }
    if (them > 0 || giu > 0) cuaSo.push({ a, b, f: (L + them) / L, g: giu });
    if (!cl.length) cl.push('vua');
    if (tre > 0.05) soTre++;
    const dd = d / tempo;
    dat.push({ i: c.i, batDau, tempo, giay: dd, nghi, tre, chienLuoc: cl });
    con = batDau + dd + nghi;
  }
  const tongRa = Math.max(banDo(cuaSo, tongDai), ...dat.map((x) => x.batDau + x.giay + 0.3));
  const giayKeoDai = cuaSo.reduce((s, w) => s + (w.b - w.a) * (w.f - 1) + w.g, 0);
  return { dat, cuaSo, tongRa, soDocNhanh, soTre, giayKeoDai };
}

/** Chia [0, tongDai) thành các đoạn liền nhau: đoạn thường (f=1) xen cửa sổ kéo dài. */
export function chiaDoan(cuaSo: CuaSo[], tongDai: number): CuaSo[] {
  const ra: CuaSo[] = [];
  let t = 0;
  for (const w of [...cuaSo].sort((x, y) => x.a - y.a)) {
    if (w.a > t + 1e-6) ra.push({ a: t, b: w.a, f: 1, g: 0 });
    ra.push(w);
    t = w.b;
  }
  if (tongDai > t + 1e-6) ra.push({ a: t, b: tongDai, f: 1, g: 0 });
  return ra;
}

// ─── Phụ đề + tên tệp ──────────────────────────────────────────────────────

export const mocSrt = (x: number) => {
  const ms = Math.max(0, Math.round(x * 1000));
  const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`;
};
export const dongSrt = (ds: { a: number; b: number; t: string }[]) =>
  ds.map((x, k) => `${k + 1}\n${mocSrt(x.a)} --> ${mocSrt(x.b)}\n${x.t}\n`).join('\n');

/** Tên tệp kết quả an toàn trên Mac/Windows/Linux (giữ tiếng Việt, bỏ / \ : * ? " < > |). */
export const tenAnToan = (s: string) => s.replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 150) || 'video';

/**
 * Bản video cần dựng theo lựa chọn "Xuất ra" của việc (thêm 18/11): `[loai, coGiongGoc]`. Trường thiếu / lạ (web cũ) ⇒ cả hai.
 * Bản không chọn thì KHÔNG dựng + KHÔNG đẩy (mỗi bản là một lượt ffmpeg trộn tiếng cả video).
 */
export function banCanDung(banRa: unknown): Array<readonly ['vi' | 'vi-goc', boolean]> {
  if (banRa === 'vi') return [['vi', false]];
  if (banRa === 'vi-goc') return [['vi-goc', true]];
  return [['vi', false], ['vi-goc', true]];
}

export function tenKetQua(ten: string, lang: string, goc: number) {
  const t = tenAnToan(ten);
  return {
    vi: `${t} [VI].mp4`,
    'vi-goc': `${t} [VI + giọng gốc ${Math.round(goc * 100)}%].mp4`,
    'srt-vi': `${t}.vi.srt`,
    'srt-goc': `${t}.${lang === 'zh' || lang === 'en' ? lang : lang || 'goc'}.srt`,
    'thong-tin': 'thong-tin.json',
  } as const;
}

// ─── Video dài (18/11/2026): lô dịch theo ký tự, ngữ cảnh, mẫu từ điển, ổ đĩa ───

/**
 * Chia các câu (theo thứ tự) thành lô dịch: mỗi lô ≤ `toiDaCau` câu VÀ tổng chữ gốc ≤ `toiDaKyTu` (câu nào một mình
 * đã vượt thì đứng riêng một lô). Trả CHỈ SỐ trong mảng vào. Video 3 giờ ~2–3 nghìn câu ⇒ ~60–80 lô cỡ đều nhau,
 * không lô nào phình làm model bỏ sót đuôi.
 */
export function chiaLoDich(caus: ReadonlyArray<{ src: string }>, o: { toiDaCau?: number; toiDaKyTu?: number } = {}): number[][] {
  const toiDaCau = Math.max(1, Math.min(60, o.toiDaCau ?? 40));
  const toiDaKyTu = Math.max(200, o.toiDaKyTu ?? 2400);
  const ra: number[][] = [];
  let lo: number[] = [];
  let kyTu = 0;
  caus.forEach((c, k) => {
    const n = c.src.length;
    if (lo.length && (lo.length >= toiDaCau || kyTu + n > toiDaKyTu)) { ra.push(lo); lo = []; kyTu = 0; }
    lo.push(k);
    kyTu += n;
  });
  if (lo.length) ra.push(lo);
  return ra;
}

/** ~n câu Việt đã dịch liền TRƯỚC chỉ số `truoc` (ngữ cảnh nối mạch cho lô sau). */
export function nguCanhTruoc(caus: ReadonlyArray<{ vi?: string }>, truoc: number, n = 6): string[] {
  const ra: string[] = [];
  for (let k = truoc - 1; k >= 0 && ra.length < n; k--) { const v = caus[k]?.vi?.trim(); if (v) ra.unshift(v); }
  return ra;
}

/**
 * Mẫu GỌN của cả bản chép để soạn từ điển một lần: video ngắn ⇒ toàn bộ; video dài ⇒ câu rải ĐỀU từ đầu tới cuối
 * (ưu tiên câu có chữ Latin / số — nơi thuật ngữ, tên sản phẩm hay nằm) tới khi đủ `toiDaKyTu`. Giữ thứ tự gốc.
 */
export function mauTuDien(caus: ReadonlyArray<{ src: string }>, toiDaKyTu = 12_000, toiDaCau = 300): string[] {
  const tong = caus.reduce((s, c) => s + c.src.length, 0);
  if (tong <= toiDaKyTu && caus.length <= toiDaCau) return caus.map((c) => c.src);
  const coThuatNgu = (s: string) => /[A-Za-z]{2,}|\d/.test(s);
  const nguon = caus.map((c, k) => ({ k, s: c.src })).filter((x) => x.s.trim());
  const uuTien = nguon.filter((x) => coThuatNgu(x.s));
  const conLai = nguon.filter((x) => !coThuatNgu(x.s));
  const chon = new Set<number>();
  let kyTu = 0;
  const rai = (ds: typeof nguon) => {
    if (!ds.length) return;
    const can = Math.min(ds.length, toiDaCau);
    const buoc = ds.length / can;
    for (let j = 0; j < can && chon.size < toiDaCau; j++) {
      const x = ds[Math.floor(j * buoc)]!;
      if (chon.has(x.k) || kyTu + x.s.length > toiDaKyTu) continue;
      chon.add(x.k);
      kyTu += x.s.length;
    }
  };
  rai(uuTien);
  rai(conLai);
  return [...chon].sort((a, b) => a - b).map((k) => caus[k]!.src);
}

/**
 * Ổ đĩa cần (byte) cho một việc: bản sao video vào ×3 (vào + hình kéo dài + 1–2 bản ra) + âm thanh trung gian theo
 * độ dài (wav 44,1 kHz stereo ~0,64 GB/giờ cho tách giọng, các flac/wav/raw khác ~1,6 GB/giờ) + 2 GB dự phòng.
 * Ước lượng dè dặt — dùng để chặn sớm một việc 3 giờ trên ổ sắp đầy (thay vì chết giữa chừng ở bước ghép).
 */
export function dungLuongCan(giay: number, byteVideo: number): number {
  const gio = Math.max(0, giay) / 3600;
  return Math.round(3 * Math.max(0, byteVideo) + gio * 2.3e9 + 2e9);
}

// ─── Dải âm (nhạc nền / giọng gốc) kéo theo hình — 15/12/2026 ──────────────

/** Độ dài nối chéo giữa hai đoạn âm (giây). Mọi chỗ nối của dải nền đều được trộn chéo, không bao giờ nối cứng. */
export const NOI_CHEO = 0.03;
/** Dời tối đa đoạn sau bao nhiêu giây để khớp pha trước khi trộn chéo. */
export const LECH_KHOP = 0.012;

/** Một đoạn của dải âm ra: lấy nguồn từ `ss` dài `t` giây (đã gồm phần dư để nối chéo), kéo `tempo` lần (≤ 1 = chậm lại). */
export interface DoanAm { ss: number; t: number; tempo: number; dau: number; mau: number }

/**
 * Kế hoạch kéo dải âm theo đúng các đoạn hình. Khác bản cũ (LỖI THẬT 14/12: đoạn hụt thì đệm số 0, phần giữ khung để LẶNG ⇒ nền
 * có lỗ im 4–16 ms ở mỗi chỗ kéo dài, nghe "tách"): mỗi đoạn được kéo cho ĐỦ đúng độ dài hình của nó (kể cả phần giữ khung),
 * mốc tính CỘNG DỒN theo mẫu (không trôi), và lấy dư `noiCheo` giây để trộn chéo với đoạn sau.
 */
export function keHoachKeoAm(doan: CuaSo[], fps: number, sr = 44100, noiCheo = NOI_CHEO): DoanAm[] {
  const ra: DoanAm[] = [];
  let tRa = 0;
  for (const w of doan) {
    const L = w.b - w.a;
    const raL = Math.max(1, Math.round((L * w.f + w.g) * fps)) / fps;
    const dau = Math.round(tRa * sr);
    tRa += raL;
    const mau = Math.round(tRa * sr) - dau;
    // Đoạn thường (không kéo): giữ nguyên tốc độ, lệch dưới một khung do làm tròn thì cắt / đệm phản xạ.
    const tempo = w.f <= 1.0001 && w.g <= 1e-6 ? 1 : Math.min(1, L / raL);
    ra.push({ ss: w.a, t: L + (noiCheo + 0.15) * tempo, tempo, dau, mau });
  }
  return ra;
}

/** Chuỗi lọc atempo cho hệ số bất kỳ (mỗi atempo chỉ nhận 0,5–2 ⇒ xâu chuỗi). '' nếu không đổi tốc độ. */
export function chuoiAtempo(tempo: number): string {
  if (Math.abs(tempo - 1) < 1e-4) return '';
  const ds: string[] = [];
  let x = tempo;
  while (x < 0.5) { ds.push('atempo=0.5'); x /= 0.5; }
  while (x > 2) { ds.push('atempo=2'); x /= 2; }
  if (Math.abs(x - 1) > 1e-4) ds.push(`atempo=${x.toFixed(5)}`);
  return ds.join(',');
}

/**
 * Đưa PCM xen kênh về đúng `can` khung: dài thì cắt, HỤT thì đệm bằng chính đuôi của nó chạy ngược (phản xạ) — liền mạch ở chỗ
 * nối và không sinh mẫu 0. Chỉ khi nguồn rỗng mới đành để lặng.
 */
export function demPhanXa(pcm: Int16Array, can: number, kenh = 2): Int16Array {
  const co = Math.floor(pcm.length / kenh);
  if (co >= can) return pcm.subarray(0, can * kenh);
  const ra = new Int16Array(can * kenh);
  ra.set(pcm.subarray(0, co * kenh));
  if (!co) return ra;
  for (let i = co; i < can; i++) {
    // phản xạ qua lại: co-1, co-2, …, 0, 1, 2, …
    const k = (i - co) % (2 * co);
    const tu = k < co ? co - 1 - k : k - co;
    for (let c = 0; c < kenh; c++) ra[i * kenh + c] = pcm[tu * kenh + c]!;
  }
  return ra;
}

/** Trộn chéo (đều công suất) `n` khung đầu của `doan` với `duoiTruoc` (phần dư của đoạn trước, cùng n khung) — sửa tại chỗ. */
export function noiCheoDau(duoiTruoc: Int16Array, doan: Int16Array, n: number, kenh = 2): void {
  const m = Math.min(n, Math.floor(duoiTruoc.length / kenh), Math.floor(doan.length / kenh));
  for (let i = 0; i < m; i++) {
    const u = (i + 0.5) / m;
    // Hai bên là CÙNG nội dung (tương quan) ⇒ trộn tuyến tính giữ mức; không dùng cos/sin (cộng công suất làm gồ +3 dB).
    for (let c = 0; c < kenh; c++) doan[i * kenh + c] = Math.round(duoiTruoc[i * kenh + c]! * (1 - u) + doan[i * kenh + c]! * u);
  }
}

/**
 * Tìm độ lệch (khung, 0…maxLech) của `doan` sao cho đầu của nó KHỚP PHA nhất với `duoiTruoc` (tương quan chuẩn hoá trên `n` khung).
 * Hai đoạn kéo bằng atempo riêng nên pha ở chỗ nối lệch nhau; trộn chéo hai sóng lệch pha làm hụt mức (đo: −6 dB với tiếng thuần).
 * Dời đoạn sau vài ms cho khớp pha rồi mới trộn (kiểu WSOLA) — nền nhạc lệch ≤ 12 ms không ai nghe ra.
 */
export function timLechKhop(duoiTruoc: Int16Array, doan: Int16Array, n: number, maxLech: number, kenh = 2): number {
  const m = Math.min(n, Math.floor(duoiTruoc.length / kenh));
  const toiDa = Math.min(maxLech, Math.floor(doan.length / kenh) - m);
  if (m < 8 || toiDa <= 0) return 0;
  const mono = (x: Int16Array, i: number) => { let v = 0; for (let c = 0; c < kenh; c++) v += x[i * kenh + c]!; return v; };
  const a = new Float64Array(m);
  let ea = 0;
  for (let i = 0; i < m; i++) { a[i] = mono(duoiTruoc, i); ea += a[i]! * a[i]!; }
  if (ea <= 0) return 0;
  let tot = 0, diem = -Infinity;
  for (let k = 0; k <= toiDa; k++) {
    let ab = 0, eb = 0;
    for (let i = 0; i < m; i += 2) { const b = mono(doan, k + i); ab += a[i]! * b; eb += b * b; }
    const d = eb > 0 ? ab / Math.sqrt(eb) : -Infinity;
    if (d > diem) { diem = d; tot = k; }
  }
  return tot;
}

// ─── Giọng gốc dưới giọng Việt (bản [VI + giọng gốc]) ──────────────────────

/** Giọng gốc phải nằm dưới giọng Việt bao nhiêu dB KHI đang có tiếng Việt (mặc định; chỉnh bằng job.gocKhiNoiDb / LT_GOC_KHI_NOI_DB). */
export const GOC_DUOI_VIET_DB = 30;

/** Hệ số (tuyến tính) cho giọng gốc trong lúc có tiếng Việt: đưa nó xuống `duoiDb` dB dưới giọng Việt, không vượt mức lúc nghỉ. */
export function heSoGocKhiNoi(lufsGoc: number, tran: number, duoiDb = GOC_DUOI_VIET_DB, lufsViet = -16): number {
  if (!Number.isFinite(lufsGoc)) return Math.min(tran, 0.03);
  return Math.max(0, Math.min(tran, 10 ** ((lufsViet - duoiDb - lufsGoc) / 20)));
}

/**
 * Đường bao âm lượng của giọng gốc theo thời gian RA (mỗi mẫu = 1/`sr` giây): `nghi` ở khoảng nghỉ, `khiNoi` trong lúc giọng
 * Việt đang đọc (lùi trước 0,05 s, giữ thêm 0,12 s sau câu), chuyển mượt `doc` giây hai đầu (cos nâng) để không nghe "bơm".
 */
export function duongBaoGoc(dat: ReadonlyArray<{ batDau: number; giay: number }>, T: number, nghi: number, khiNoi: number, sr = 1000, doc = 0.08): Float32Array {
  const n = Math.max(1, Math.ceil(T * sr));
  const ra = new Float32Array(n).fill(nghi);
  const nd = Math.max(1, Math.round(doc * sr));
  for (const d of dat) {
    if (!(d.giay > 0)) continue;
    const a = Math.round((d.batDau - 0.05) * sr), b = Math.round((d.batDau + d.giay + 0.12) * sr);
    for (let i = Math.max(0, a - nd); i < Math.min(n, b + nd); i++) {
      const xa = i < a ? a - i : i >= b ? i - b + 1 : 0;
      const u = xa >= nd ? 1 : 0.5 - 0.5 * Math.cos((Math.PI * xa) / nd); // 0 = trong câu, 1 = ngoài hẳn
      const v = khiNoi + (nghi - khiNoi) * u;
      if (v < ra[i]!) ra[i] = v;
    }
  }
  return ra;
}

/**
 * Lọc ffmpeg cho giọng gốc: có đường bao (đầu vào `iBao`, mono, tần số thấp) ⇒ nhân từng mẫu (amultiply); không ⇒ âm lượng cố định.
 * Đường bao lên stereo bằng `pan` (KHÔNG dùng aformat: mono→stereo của swr hạ mỗi tai 3 dB).
 */
export function locGiongGoc(iGoc: number, iBao: number | null, goc: number): string[] {
  if (iBao === null) return [`[${iGoc}:a]volume=${goc}[g]`];
  return [
    `[${iBao}:a]aresample=44100,pan=stereo|c0=c0|c1=c0,aformat=sample_fmts=fltp[gb]`,
    `[${iGoc}:a]aresample=44100,aformat=sample_fmts=fltp:channel_layouts=stereo[g0]`,
    '[g0][gb]amultiply[g]',
  ];
}
