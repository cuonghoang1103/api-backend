/**
 * So khớp Ý trong câu trả lời phỏng vấn — thuần, không LLM (WEB-24).
 *
 * Bản cũ dùng `includes()` trên cả câu: bỏ lỡ cách nói tiếng Việt, lại "trúng" khi các chữ của khoá nằm rải rác hoặc
 * trong câu phủ định ("await KHÔNG chặn event loop" bị trừ điểm vì cờ đỏ "await chặn cả event loop"). Bản này:
 *  - so theo TỪ, không phân biệt hoa/thường, gạch nối, dính/rời chữ, số nhiều, -ing/-ed; gõ không dấu vẫn nhận;
 *  - mỗi khoá tách thành các khái niệm (`khaiNiem.ts`), mỗi khái niệm nhận mọi cách gọi Anh/Việt, các khái niệm phải
 *    đứng GẦN nhau;
 *  - chỗ bị phủ nhận ("không phải X", "is not X", "không có X") không tính.
 */
import { KHAI_NIEM } from './khaiNiem.js';

export interface Tu { c: string; g: string; cau: number } // chữ gốc · gốc từ (không -s/-ing/-ed) · số thứ tự câu
export interface VanBan { tu: Tu[]; khongDau: boolean; tho: string }

const boDau = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
const coDau = (s: string) => /[^\x00-\x7f]/.test(s);
/** Kiểu đặt dấu cũ/mới: hoà = hòa, khoẻ = khỏe, luỹ = lũy. */
const DAU_MOI: Record<string, string> = {
  oà: 'òa', oá: 'óa', oả: 'ỏa', oã: 'õa', oạ: 'ọa', oè: 'òe', oé: 'óe', oẻ: 'ỏe', oẽ: 'õe', oẹ: 'ọe', uỳ: 'ùy', uý: 'úy', uỷ: 'ủy', uỹ: 'ũy', uỵ: 'ụy',
};
const RE_DAU = new RegExp(`(?:${Object.keys(DAU_MOI).join('|')})(?!\\p{L})`, 'gu');

function gocTu(t: string): string {
  if (coDau(t) || t.length < 4) return t;
  let r = t;
  if (/ies$/.test(r) && r.length > 4) r = `${r.slice(0, -3)}y`;
  else if (/(ss|sh|ch|x|z)es$/.test(r)) r = r.slice(0, -2);
  else if (/[^su]s$/.test(r)) r = r.slice(0, -1);
  const bo = /ing$/.test(r) ? 3 : /ed$/.test(r) ? 2 : 0;
  if (bo && r.length - bo >= 3 && /[aeiouy]/.test(r.slice(0, -bo))) {
    r = r.slice(0, -bo);
    if (/([bdgmnprt])\1$/.test(r)) r = r.slice(0, -1); // batching ⇒ batch, mapping ⇒ map
  }
  return r.length > 3 && r.endsWith('e') ? r.slice(0, -1) : r;
}

export function tachTu(s: string): VanBan {
  const tho = (s || '').slice(0, 30_000).normalize('NFC').toLowerCase().replace(/[’‘]/g, "'").replace(RE_DAU, (m) => DAU_MOI[m] ?? m);
  const t = tho
    .replace(/\b(do|does|did|is|are|was|were|wo|ca|could|should|would|has|have|had)n't\b/g, '$1 not').replace(/\bcannot\b/g, 'can not');
  const tu: Tu[] = [];
  let cau = 0;
  for (const m of t.matchAll(/[\p{L}\p{N}#%+]+|(?<![.!?;:\n])[.!?;:\n]+(?=\s|$)|,/gu)) {
    const c = m[0];
    if (/^[.!?;:\n]/.test(c)) { cau++; continue; }
    if (c === ',') continue;
    tu.push({ c, g: gocTu(c), cau });
  }
  const chu = tu.filter((x) => /\p{L}/u.test(x.c));
  return { tu, tho, khongDau: chu.length > 0 && chu.filter((x) => coDau(x.c)).length / chu.length < 0.05 };
}

const NOI = new Set(['a', 'an', 'the', 'of', 'to', 'in', 'on', 'and', 'or', 'is', 'are', 'be', 'by', 'for', 'with', 'và', 'là', 'của', 'các', 'những', 'một', 'cho', 'với', 'bị', 'được', 'hoặc', 'thì', 'mà', 'cả']);
const PHU_DINH = new Set(['không', 'chẳng', 'chưa', 'đừng', 'not', 'never', 'no', 'without', 'khong']);

function bang(tra: Tu, khoa: Tu, khongDau: boolean): boolean {
  if (tra.c === khoa.c || tra.g === khoa.g) return true;
  // Chỉ bỏ dấu khi CẢ câu trả lời gõ không dấu: "đói" ≠ "đổi", "ghi" ≠ "ghì" trong câu có dấu.
  return khongDau && coDau(khoa.c) && tra.c === boDau(khoa.c);
}

/** Vị trí [đầu, cuối] của một cách gọi trong câu trả lời — liền nhau; dính/rời chữ đều được. */
function timCum(vb: VanBan, cum: Tu[]): Array<[number, number]> {
  const ra: Array<[number, number]> = [];
  const lien = cum.map((x) => x.c).join('');
  const goc = cum.map((x) => x.c).slice(0, -1).join('') + (cum.at(-1)?.g ?? '');
  // Phủ định trong chính cách gọi ("không chặn") được cách tối đa 2 từ: "không hề làm chặn", "does not really block".
  const coPhuDinh = cum.length > 1 && PHU_DINH.has(cum[0].c);
  for (let i = 0; i < vb.tu.length; i++) {
    if (bang(vb.tu[i], cum[0], vb.khongDau)) {
      let j = i;
      let k = 1;
      for (; k < cum.length; k++) {
        const noi = k === 1 && coPhuDinh ? 3 : 1;
        let thay = -1;
        for (let b = 1; b <= noi && thay < 0; b++) if (vb.tu[j + b]?.cau === vb.tu[i].cau && bang(vb.tu[j + b], cum[k], vb.khongDau)) thay = j + b;
        if (thay < 0) break;
        j = thay;
      }
      if (k === cum.length) { ra.push([i, j]); continue; }
    }
    if (lien.length < 5 && /^\p{L}+$/u.test(lien)) continue; // "in", "sql"… không ghép chữ ("n + 1" thì ghép)
    let gop = '';
    for (let j = i; j < Math.min(vb.tu.length, i + cum.length + 2) && gop.length < lien.length; j++) {
      const truoc = gop;
      gop += vb.tu[j].c;
      if (gop === lien || truoc + vb.tu[j].g === goc) { if (j > i || cum.length > 1) ra.push([i, j]); break; }
    }
  }
  return ra;
}

interface CachGoi { tu: Tu[]; chuoi: string }
const doc = (s: string): CachGoi => { const tu = tachTu(s).tu; return { tu, chuoi: tu.map((x) => x.g).join(' ') }; };
const NHOM = KHAI_NIEM.map((k) => ({ tieuCuc: k.tieuCuc, cach: k.cachGoi.map(doc) }));
const TRA = new Map<string, number[]>();
NHOM.forEach((n, i) => n.cach.forEach((c) => TRA.set(c.chuoi, [...(TRA.get(c.chuoi) ?? []), i])));
const DAI_NHAT = Math.max(...NHOM.flatMap((n) => n.cach.map((c) => c.tu.length)));

interface Manh { cach: Tu[][]; tieuCuc: boolean }

/** Tách khoá thành các khái niệm: cụm dài nhất có trong bảng trước, từ lẻ còn lại giữ nguyên. */
function tachManh(khoa: string): Manh[] {
  const tu = tachTu(khoa).tu;
  const ra: Manh[] = [];
  for (let i = 0; i < tu.length;) {
    let dai = 0;
    let ids: number[] = [];
    for (let n = Math.min(DAI_NHAT, tu.length - i); n >= 1 && !dai; n--) {
      const id = TRA.get(tu.slice(i, i + n).map((x) => x.g).join(' '));
      if (id) { dai = n; ids = id; }
    }
    if (dai) {
      ra.push({ cach: [tu.slice(i, i + dai), ...ids.flatMap((x) => NHOM[x].cach.map((c) => c.tu))], tieuCuc: ids.some((x) => NHOM[x].tieuCuc) });
      i += dai;
    } else if (PHU_DINH.has(tu[i].c) && tu[i + 1]) {
      ra.push({ cach: [[tu[i], tu[i + 1]]], tieuCuc: false });
      i += 2;
    } else {
      if (!NOI.has(tu[i].c) || tu.length === 1) ra.push({ cach: [[tu[i]]], tieuCuc: false });
      i++;
    }
  }
  return ra;
}

const DIEU_KIEN = new Set(['nếu', 'khi', 'để', 'giúp', 'nhằm', 'tránh', 'if', 'when', 'avoid', 'unless', 'chỉ', 'only', 'just', 'neu', 'khi', 'de', 'giup', 'tranh']);
const DEM = new Set(['là', 'một', 'cái', 'hề', 'a', 'an', 'the', 'any', 'bất', 'kỳ', 'khái', 'niệm', 'la', 'mot', 'really']);
const TON_TAI = new Set(['có', 'dùng', 'cần', 'tồn', 'tại', 'phải', 'liên', 'quan', 'have', 'has', 'use', 'need', 'exist', 'co', 'dung', 'can', 'phai']);

/** Chỗ này có bị PHỦ NHẬN không ("không phải X", "is not an X", "Node không có X")? */
function biPhuNhan(vb: VanBan, dau: number, tieuCuc: boolean): boolean {
  let i = dau - 1;
  const cau = vb.tu[dau].cau;
  let phai = false;
  let la = false;
  let tonTai = false;
  for (let b = 0; b < 5 && i >= 0 && vb.tu[i].cau === cau; b++, i--) {
    const c = vb.tu[i].c;
    if (PHU_DINH.has(c)) {
      // "is not X" / "không phải X" luôn là phủ nhận; "không có dirty read" với khái niệm sự cố thì không.
      const laPhuNhan = phai || ['is', 'are', 'was'].includes(vb.tu[i - 1]?.c ?? '');
      if (tieuCuc && !(laPhuNhan && (la || !phai))) return false; // "không phải quét toàn bảng" = khỏi phải quét
      if (!laPhuNhan) {
        for (let k = 1; k <= 6; k++) { const t = vb.tu[i - k]; if (!t || t.cau !== cau) break; if (DIEU_KIEN.has(t.c)) return false; }
        // "không có X thì…" là câu điều kiện nói về vai trò của X.
        for (let k = 1; k <= 6; k++) { const t = vb.tu[dau + k]; if (!t || t.cau !== cau) break; if (t.c === 'thì' || t.c === 'thi' || t.c === 'then') return false; }
        if (tonTai && !vb.tu.slice(0, i).some((t) => t.cau === cau)) return false; // "Không cần X." đứng đầu câu: chưa rõ chủ thể
      }
      return true;
    }
    if (c === 'phải' || c === 'phai') phai = true;
    if (c === 'là' || c === 'la') la = true;
    if (TON_TAI.has(c)) { tonTai = true; continue; }
    if (!DEM.has(c)) return false;
  }
  return false;
}

/** Cửa sổ nhỏ nhất chứa đủ các mảnh; `moc` = các mảnh từ vị trí này trở đi phải đứng SAU mọi mảnh trước nó. */
function ghepGan(viTri: Array<Array<[number, number]>>, tran: number, moc = 0): [number, number] | null {
  let tot: [number, number] | null = null;
  for (const goc of viTri[0]) {
    let dau = goc[0], cuoi = goc[1], cuoiTruoc = goc[1], ok = true;
    for (let k = 1; k < viTri.length && ok; k++) {
      if (k === moc) cuoiTruoc = cuoi;
      const ung = viTri[k].filter((v) => (moc && k >= moc ? v[0] > cuoiTruoc : true));
      let gan: [number, number] | null = null;
      for (const v of ung) if (!gan || Math.abs(v[0] - goc[0]) < Math.abs(gan[0] - goc[0])) gan = v;
      if (!gan) { ok = false; break; }
      dau = Math.min(dau, gan[0]); cuoi = Math.max(cuoi, gan[1]);
    }
    if (ok && cuoi - dau + 1 <= tran && (!tot || cuoi - dau < tot[1] - tot[0])) tot = [dau, cuoi];
  }
  return tot;
}

export type SynonymMap = Record<string, string[]>;

/**
 * Đồng nghĩa khai riêng ở câu hỏi (phần lớn do AI sinh) hay khai cả từ LIÊN QUAN: `microtask: ['promise']` làm câu
 * "Promise phải chờ mạng" được tính ý microtask. Khoá đã có trong bảng chung thì chỉ nhận thêm cách gọi từ hai chữ trở
 * lên hoặc cùng gốc chữ; khoá nào cũng không nhận cách gọi trùng một khái niệm KHÁC trong bảng.
 */
function dongNghiaDung(khoa: string, ds: string[]): string[] {
  const nhomKhoa = new Set(TRA.get(doc(khoa).chuoi) ?? []);
  const gon = (s: string) => boDau(s.toLowerCase()).replace(/[^a-z0-9]/g, '');
  return ds.filter((x) => {
    const c = doc(x);
    if (!c.tu.length) return false;
    const cungGoc = gon(x).includes(gon(khoa)) || (gon(x).length >= 4 && gon(khoa).includes(gon(x)));
    if (cungGoc) return true;
    const nhom = TRA.get(c.chuoi);
    if (nhom && nhomKhoa.size) return nhom.some((i) => nhomKhoa.has(i));
    return !nhomKhoa.size || c.tu.length > 1;
  });
}

/** `parentPort.postMessage` ⇒ `postMessage`; bỏ qua tên quá chung (`Promise.all`, `arr.map`). */
function tenRieng(khoa: string): string[] {
  const m = /^[\w$]+(?:\.[\w$]+)*\.([a-z][a-z0-9]*[A-Z]\w+|[a-z]\w{7,})(?:\(.*\))?$/.exec(khoa.trim());
  return m ? [m[1]] : [];
}

function cachCuaKhoa(khoa: string, synonyms: SynonymMap): string[] {
  const k = khoa.toLowerCase();
  const rieng = Object.entries(synonyms).find(([t]) => t.toLowerCase() === k)?.[1];
  return [khoa, ...tenRieng(khoa), ...(Array.isArray(rieng) ? dongNghiaDung(khoa, rieng) : [])];
}

/**
 * Khoá (hoặc cách gọi khác) có được NÊU trong câu trả lời không? Trả vị trí để tính độ nhồi.
 * `boQua` = các đoạn khẳng định điều sai (cờ đỏ): từ khoá nằm trong đó không được tính điểm.
 */
export function neuY(vb: VanBan, khoa: string, synonyms: SynonymMap = {}, boQua: ReadonlyArray<[number, number]> = []): [number, number] | null {
  for (const cach of cachCuaKhoa(khoa, synonyms)) {
    // "in (" và khoá chỉ có ký hiệu: so thẳng trên chữ gốc.
    if (/^\p{L}{1,3}\s*\($/u.test(cach.trim())) {
      const m = new RegExp(`(?<!\\p{L})${cach.trim().replace(/(?<!\s)\s*\($/, '')}\\s*\\(`, 'iu').exec(vb.tho);
      if (m) return [0, 0];
      continue;
    }
    const manh = tachManh(cach);
    if (!manh.length) continue;
    const duoc = (tieuCuc: boolean) => ([d]: [number, number]) => !boQua.some(([a, b]) => d >= a && d <= b) && !biPhuNhan(vb, d, tieuCuc);
    const nguyen = timCum(vb, tachTu(cach).tu).find(duoc(manh.some((m) => m.tieuCuc))); // cả khoá viết liền ("PromiseAll")
    if (nguyen) return nguyen;
    const viTri = manh.map((m) => m.cach.flatMap((c) => timCum(vb, c)).filter(duoc(m.tieuCuc)));
    if (viTri.some((v) => !v.length)) continue;
    // Mã nguồn viết `try { … } catch`: khoá nối bằng gạch/chéo được đứng xa nhau hơn.
    const tran = Math.max(manh.length === 1 ? DAI_NHAT + 2 : 12, manh.length * 4) + (/[a-z][-/][a-z]/i.test(cach) && !/\s/.test(cach) ? 30 : 0);
    const g = ghepGan(viTri, tran);
    if (g) return g;
  }
  return null;
}

const QUAN_HE = new Set(['trước', 'sau', 'hơn', 'before', 'after', 'than']);
const BAC_BO = new Set([...PHU_DINH, 'sai', 'nhầm', 'wrong', 'false', 'myth', 'incorrect', 'hiểu']);

/**
 * Câu trả lời có KHẲNG ĐỊNH điều sai (cờ đỏ) không? Khắt khe hơn `neuY`: cùng câu, đúng hai vế khi cờ nói về
 * trước/sau/hơn, và cùng cực phủ định — "await không chặn event loop" không phải cờ "await chặn event loop".
 */
export function khangDinhSai(vb: VanBan, co: string, synonyms: SynonymMap = {}): [number, number] | null {
  const demPD = (ds: Tu[]) => ds.filter((t) => BAC_BO.has(t.c)).length;
  for (const cach of cachCuaKhoa(co, synonyms)) {
    const manh = tachManh(cach);
    if (!manh.length) continue;
    const pdCo = demPD(tachTu(cach).tu);
    const moc = manh.findIndex((m) => m.cach[0].length === 1 && QUAN_HE.has(m.cach[0][0].c)) + 1; // vế sau "trước/hơn"
    for (const cau of new Set(vb.tu.map((t) => t.cau))) {
      const goc = vb.tu.findIndex((t) => t.cau === cau);
      const con: VanBan = { ...vb, tu: vb.tu.filter((t) => t.cau === cau) };
      const viTri = manh.map((m) => m.cach.flatMap((c) => timCum(con, c)));
      if (viTri.some((v) => !v.length)) continue;
      const g = ghepGan(viTri, Math.max(12, manh.length * 4), moc);
      if (!g) continue;
      const pdTra = demPD(con.tu.slice(Math.max(0, g[0] - 3), g[1] + 1)) + (/\b(sai|wrong|false|myth|nhầm)\b/u.test(con.tu.slice(g[1] + 1).map((t) => t.c).join(' ')) ? 1 : 0);
      // Ý nêu ngay quanh lời khẳng định sai cũng không tính (tối đa 12 từ mỗi bên — lời nói chuyển chữ không có dấu câu).
      if (pdCo ? pdTra >= pdCo : pdTra === 0) return [goc + Math.max(0, g[0] - 12), goc + Math.min(con.tu.length - 1, g[1] + 12)];
    }
  }
  return null;
}

const TRUOC = new Set(['trước', 'before']);
const SAU = new Set(['sau', 'after']);
/** "trước khi", "trước hết", "sau đó", "sau mỗi", "before that": không phải so hai thứ với nhau. */
const KHONG_SO = new Set(['hết', 'tiên', 'đó', 'này', 'cùng', 'mỗi', 'một', 'đây', 'that', 'this', 'each', 'every', 'được', 'thì']);
/** Thứ đem so thứ tự: tên trong mã (setTimeout, process.nextTick, postMessage…) hoặc Promise. Chữ thường thì không chắc. */
const LA_TEN = /^(?:[a-z]+[A-Z]\w*|Promise|await)$/;

/**
 * Các cặp "A chạy trước B" nêu rõ trong một đoạn văn, dạng "a<b". Chỉ nhận hai TÊN trong mã đứng hai bên chữ
 * trước/sau, trong cùng một vế, không có phủ định — thà bỏ sót còn hơn bắt nhầm.
 */
function thuTuNeu(doan: string): Set<string> {
  const ra = new Set<string>();
  for (const ve of (doan || '').split(/[.;:!?\n](?=\s|$)|,|\b(?:còn|nhưng|while|but|and then|rồi)\b/iu)) {
    const tu = ve.match(/[\p{L}\p{N}_]+/gu) ?? [];
    if (tu.some((t) => BAC_BO.has(t.toLowerCase()))) continue;
    tu.forEach((t, i) => {
      const w = t.toLowerCase();
      const truoc = TRUOC.has(w);
      if ((!truoc && !SAU.has(w)) || KHONG_SO.has((tu[i + 1] ?? '').toLowerCase())) return;
      const trai = tu.slice(Math.max(0, i - 8), i).filter((x) => LA_TEN.test(x)).at(-1)?.toLowerCase();
      const phai = tu.slice(i + 1, i + 7).find((x) => LA_TEN.test(x))?.toLowerCase();
      if (!trai || !phai || trai === phai) return;
      ra.add(truoc ? `${trai}<${phai}` : `${phai}<${trai}`);
    });
  }
  return ra;
}

/** Câu trả lời nói NGƯỢC thứ tự đáp án mẫu nêu? Trả các cặp sai, dạng "Promise trước setTimeout" theo đáp án. */
export function nguocThuTu(traLoi: string, dapAn: string | null | undefined): Array<[string, string]> {
  if (!dapAn) return [];
  const dung = thuTuNeu(dapAn);
  const noi = thuTuNeu(traLoi);
  return [...dung].filter((c) => {
    const [a, b] = c.split('<');
    return !dung.has(`${b}<${a}`) && noi.has(`${b}<${a}`) && !noi.has(c);
  }).map((c) => c.split('<').map((x) => new RegExp(x, 'i').exec(dapAn)?.[0] ?? x) as [string, string]);
}

/**
 * Câu trả lời chỉ là danh sách từ khoá? Ít nhất 4 ý trúng mà hầu như không còn chữ nào để giải thích
 * (dưới 0,75 từ ngoài khoá cho mỗi ý, không kể từ nối).
 */
export function nhoiTuKhoa(vb: VanBan, trung: Array<[number, number]>): boolean {
  if (trung.length < 4) return false;
  const phu = new Set<number>();
  for (const [a, b] of trung) for (let i = a; i <= b; i++) phu.add(i);
  const conLai = vb.tu.filter((t, i) => !phu.has(i) && !NOI.has(t.c)).length;
  return conLai / trung.length < 0.75;
}
