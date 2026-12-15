/**
 * CT Lồng Tiếng — đếm âm tiết tiếng Việt + vòng "dịch GỌN" của `POST /noi-bo/dich` (15/12/2026, trạm 1.3).
 * ─────────────────────────────────────────────────────────────────────────────────────────────────────────
 * Trạm gửi mỗi câu thêm `amTiet` (số âm tiết Việt ĐÍCH = tốc độ giọng × khe đã trừ nghỉ) và `gon: true` (cần bản GỌN).
 * Backend: `gon` ⇒ prompt buộc vừa đúng khoảng đích; sau khi model trả thì ĐO; câu vượt đích > 8 % ⇒ hỏi lại ĐÚNG MỘT lần
 * chỉ các câu đó (kèm bản trước + số âm tiết hiện tại/đích), rồi chọn bản (`chonBan`). Không `gon` mà có `amTiet` ⇒ gợi ý mềm.
 * Trạm cũ không gửi hai trường ⇒ không đổi gì. Mọi hàm ở đây THUẦN (test: longTiengAmTiet.test.ts).
 */

/** Vượt đích quá ngưỡng này (8 %) ⇒ hỏi lại — cùng ngưỡng `canDichGon` của trạm. */
export const NGUONG_VUOT = 1.08;

// ── Đếm âm tiết ────────────────────────────────────────────────────────────

/** Số âm tiết khi đọc một nhóm 3 chữ số. `dau` = nhóm đầu (không đọc "không trăm"/"lẻ" thừa phía trước). */
function amTietNhom3(g: number, dau: boolean): number {
  const h = Math.floor(g / 100), t = Math.floor((g % 100) / 10), u = g % 10;
  if (dau && h === 0) {
    if (t === 0) return 1; // "năm"
    return (t === 1 ? 1 : 2) + (u ? 1 : 0); // "mười lăm" | "hai mươi (mốt)"
  }
  let n = 2; // "x trăm" (kể cả "không trăm" ở nhóm sau)
  if (t === 0 && u === 0) return n;
  if (t === 0) return n + 2; // "lẻ năm"
  n += t === 1 ? 1 : 2;
  return n + (u ? 1 : 0);
}

/** Số âm tiết khi đọc một số nguyên tiếng Việt ("2026" = hai nghìn không trăm hai mươi sáu = 7). Dãy > 12 chữ số ⇒ đọc từng số. */
export function amTietSoNguyen(chuSo: string): number {
  if (!/^\d+$/.test(chuSo)) return 0;
  if (chuSo.length > 12) return chuSo.length;
  const s = chuSo.replace(/^0+(?=\d)/, '');
  if (s === '0') return 1;
  const nhom: number[] = [];
  for (let k = s.length; k > 0; k -= 3) nhom.unshift(Number(s.slice(Math.max(0, k - 3), k)));
  let n = 0;
  nhom.forEach((g, k) => {
    if (k > 0 && g === 0) return;
    n += amTietNhom3(g, k === 0);
    if (k < nhom.length - 1) n += 1; // nghìn / triệu / tỷ
  });
  return n;
}

/** Viết tắt đọc như một từ (không đánh vần từng chữ). */
const VIET_TAT_DOC_LIEN: Record<string, number> = { RAM: 1, ROM: 1, LAN: 1, WAN: 1, GIF: 1, JSON: 2, YAML: 2, NASA: 2, LINQ: 1, SaaS: 1, PaaS: 1 };
const NGUYEN_AM = /[aeiouy]+/g;

/** Một mẩu chữ La-tinh KHÔNG dấu: tiếng Việt không dấu ("con", "khoai") = 1 cụm nguyên âm; tiếng Anh ≈ số cụm nguyên âm. */
function amTietLatin(w: string): number {
  if (VIET_TAT_DOC_LIEN[w] !== undefined) return VIET_TAT_DOC_LIEN[w]!;
  if (VIET_TAT_DOC_LIEN[w.toUpperCase()] !== undefined && w === w.toUpperCase()) return VIET_TAT_DOC_LIEN[w.toUpperCase()]!;
  if (w.length >= 2 && w.length <= 6 && w === w.toUpperCase()) return w.length; // CPU, API, AWS ⇒ đánh vần
  const thuong = w.toLowerCase();
  const cum = thuong.match(NGUYEN_AM)?.length ?? 0;
  if (!cum) return Math.min(4, Math.max(1, w.length)); // "js", "x", "k8s" (phần chữ) ⇒ đánh vần, trần 4
  // "e" câm cuối ("code", "fire", "node") — chỉ khi còn cụm khác; "xe", "nghe" giữ 1.
  if (cum > 1 && /[^aeiouy]e$/.test(thuong)) return cum - 1;
  return cum;
}

/** Một token (đã tách theo khoảng trắng, đã bỏ dấu câu). */
function amTietToken(w: string): number {
  if (/^\d+$/.test(w)) return amTietSoNguyen(w);
  const cjk = w.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/gu);
  if (cjk) return cjk.length;
  if (/[^\x00-\x7F]/.test(w)) return 1; // có dấu tiếng Việt ⇒ một tiếng
  // Trộn chữ + số ("x86", "H100", "M2") ⇒ đếm từng phần.
  return (w.match(/\d+|[A-Za-z]+/g) ?? []).reduce((n, p) => n + (/^\d/.test(p) ? amTietSoNguyen(p) : amTietLatin(p)), 0);
}

/**
 * Số âm tiết khi ĐỌC câu tiếng Việt: ≈ số từ tách theo khoảng trắng sau khi bỏ dấu câu, với số đọc thành chữ ("100" = 2,
 * "3,5" = ba phẩy năm = 3, "50%" = năm mươi phần trăm = 4), viết tắt in hoa đánh vần ("CPU" = 3), từ tiếng Anh ≈ số cụm
 * nguyên âm ("container" = 3). THUẦN.
 */
export function demAmTiet(s: string): number {
  let t = String(s ?? '').normalize('NFC');
  let them = 0;
  // Số có dấu phân cách nghìn (1.000.000 / 1,000) ⇒ một số.
  t = t.replace(/\d{1,3}(?:[.,]\d{3})+(?![.,]?\d)/g, (m) => m.replace(/[.,]/g, ''));
  // Số thập phân / phiên bản (3,5 · 5.5) ⇒ phần nguyên + "phẩy/chấm" + phần sau.
  t = t.replace(/(\d+)[.,](\d+)/g, (_m, a: string, b: string) => { them += 1; return `${a} ${b}`; });
  // Phần trăm ⇒ "phần trăm".
  t = t.replace(/%/g, () => { them += 2; return ' '; });
  const tokens = t.replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);
  return tokens.reduce((n, w) => n + amTietToken(w), them);
}

// ── Câu dịch + prompt ──────────────────────────────────────────────────────

export interface CauDichGon {
  i: number; giay: number; toiDa: number; src: string;
  /** Số âm tiết Việt đích (trạm 1.3+). */ amTiet?: number;
  /** true = cần bản GỌN, vừa đúng `amTiet`. */ gon?: boolean;
  /** Chỉ lượt rút gọn: bản dịch trước + số âm tiết của nó. */ banTruoc?: string; hienTai?: number;
}

/** Đọc `amTiet` / `gon` từ một câu trạm gửi; thiếu/không hợp lệ ⇒ không có trường (trạm cũ y như trước). THUẦN. */
export function docTruongGon(o: Record<string, unknown>): { amTiet?: number; gon?: true } {
  const a = Math.round(Number(o.amTiet));
  const amTiet = Number.isFinite(a) && a >= 1 ? Math.min(400, a) : undefined;
  return { ...(amTiet ? { amTiet } : {}), ...(amTiet && o.gon === true ? { gon: true as const } : {}) };
}

/** Đoạn luật độ dài theo âm tiết thêm vào prompt dịch — rỗng khi không câu nào có `amTiet` (prompt y như bản cũ). THUẦN. */
export function luatAmTiet(cau: ReadonlyArray<CauDichGon>): string {
  const coGon = cau.some((c) => c.gon && c.amTiet);
  const coMem = cau.some((c) => c.amTiet && !c.gon);
  const rutGon = cau.some((c) => c.banTruoc);
  if (!coGon && !coMem) return '';
  const dong: string[] = ['ÂM TIẾT: "amTiet" = số âm tiết tiếng Việt ĐÍCH của câu để giọng đọc vừa khít khe hình (mỗi tiếng = 1 âm tiết; số đọc thành chữ, vd "2026" = 7; viết tắt đánh vần, vd "CPU" = 3).'];
  if (coGon) dong.push('Câu có "gon":true: BẮT BUỘC dịch GỌN — tiếng Việt nói tự nhiên, giữ ý chính và thuật ngữ, độ dài VỪA ĐÚNG khoảng "amTiet" âm tiết (được ngắn hơn tối đa ~15 %, KHÔNG được dài hơn). Bỏ từ đệm, đại từ/chủ ngữ lặp, cụm vòng vo; gộp ý; dùng từ ngắn hơn. Không cụt lủn kiểu điện tín.');
  if (coMem) dong.push('Câu có "amTiet" mà không có "gon": đó là GỢI Ý — cố gắng quanh con số đó, ưu tiên tự nhiên và đủ ý.');
  if (rutGon) dong.push('LƯỢT RÚT GỌN: các câu dưới đây đã dịch một lần nhưng còn DÀI — "banTruoc" là bản trước, "hienTai" là số âm tiết của nó, vượt đích "amTiet". Viết lại ngắn hơn hẳn, ≤ "amTiet" âm tiết, giữ ý chính.');
  return `${dong.join('\n')}\n`;
}

// ── Vòng rút gọn ───────────────────────────────────────────────────────────

/** Câu `gon` có bản dịch vượt đích > ngưỡng. THUẦN. */
export function cauVuotDich(cau: ReadonlyArray<CauDichGon>, ra: ReadonlyMap<number, string>, nguong = NGUONG_VUOT): CauDichGon[] {
  return cau.filter((c) => c.gon && c.amTiet && ra.has(c.i) && demAmTiet(ra.get(c.i)!) > c.amTiet * nguong);
}

/**
 * Chọn bản cho một câu: bản KHÔNG vượt đích mà gần đích nhất (dài nhất trong số ≤ đích) được ưu tiên; không bản nào
 * ≤ đích ⇒ bản ngắn nhất. Hoà ⇒ bản đứng trước (bản cũ). THUẦN.
 */
export function chonBan(amTiet: number, ban: ReadonlyArray<string>): string {
  const co = ban.filter(Boolean).map((vi) => ({ vi, n: demAmTiet(vi) }));
  if (!co.length) return '';
  const khongVuot = co.filter((x) => x.n <= amTiet);
  if (khongVuot.length) return khongVuot.reduce((a, b) => (b.n > a.n ? b : a)).vi;
  return co.reduce((a, b) => (b.n < a.n ? b : a)).vi;
}

export interface KetQuaRutGon { soVuot: number; soLanGoiLai: 0 | 1; chiTiet: Array<{ i: number; amTiet: number; truoc: number; sau: number }> }

/**
 * Câu `gon` vượt đích > 8 % ⇒ gọi lại ĐÚNG MỘT lần chỉ các câu đó (kèm bản trước + số âm tiết hiện tại/đích) rồi chọn bản
 * (`chonBan`). Lượt gọi lại lỗi ⇒ giữ bản cũ. Sửa `ra` tại chỗ. Không bao giờ gọi lần thứ hai.
 */
export async function rutGonMotLan(
  cau: ReadonlyArray<CauDichGon>, ra: Map<number, string>, goi: (cau: CauDichGon[]) => Promise<Map<number, string>>,
): Promise<KetQuaRutGon> {
  const vuot = cauVuotDich(cau, ra);
  if (!vuot.length) return { soVuot: 0, soLanGoiLai: 0, chiTiet: [] };
  const hoi = vuot.map((c) => ({ ...c, banTruoc: ra.get(c.i)!, hienTai: demAmTiet(ra.get(c.i)!) }));
  const moi = await goi(hoi).catch(() => new Map<number, string>());
  const chiTiet = hoi.map((c) => {
    const vi = chonBan(c.amTiet!, [c.banTruoc, moi.get(c.i) ?? '']);
    ra.set(c.i, vi);
    return { i: c.i, amTiet: c.amTiet!, truoc: c.hienTai, sau: demAmTiet(vi) };
  });
  return { soVuot: vuot.length, soLanGoiLai: 1, chiTiet };
}
