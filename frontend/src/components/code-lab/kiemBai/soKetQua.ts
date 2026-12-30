/**
 * SO KẾT QUẢ CONSOLE với kết quả mẫu của đề, từng dòng (30/12/2026). Hàm thuần, chạy trong trình duyệt, không AI.
 *
 * Người học chạy bài ở terminal, NetBeans, IntelliJ, VS Code… rồi dán nguyên màn hình vào. Phần KHÔNG phải kết quả được bỏ
 * trước khi so: dòng nhắc lệnh, chữ của IDE, mã màu, khoảng trắng cuối dòng, dòng trống cuối, và những chữ chính họ gõ vào
 * (terminal in lại). Dòng nào đề thật sự có thì không bao giờ bị bỏ.
 *
 * Khớp ở đây chỉ nói "chữ in ra giống mẫu". Nó không thay bộ kiểm và không được dùng để đánh dấu đã giải.
 */
export type KieuLech = 'thieuDong' | 'thuaDong' | 'khoangTrang' | 'hoaThuong' | 'dauViet' | 'dauCau' | 'so' | 'noiDung';
/** Đoạn [đầu, cuối) khác nhau trong mỗi bên. */
export interface DoanKhac { mong: [number, number]; thay: [number, number] }
export interface HangSo { /** null = bên này không có dòng */ mong: string | null; thay: string | null; /** số dòng 1..n của mỗi bên */ soMong: number | null; soThay: number | null; giong: boolean; doan?: DoanKhac }
export interface DongLech { /** số dòng, theo kết quả mẫu (dòng thừa thì theo phần đã dán) */ dong: number; kieu: KieuLech; mong: string | null; thay: string | null; doan?: DoanKhac }
export interface KetQuaSo { khop: boolean; /** không còn chữ nào để so */ trong: boolean; hang: HangSo[]; lech: DongLech | null; soLech: number; /** số dòng nhắc lệnh, chữ của IDE đã bỏ */ boLenh: number; /** số lần gõ vào đã bỏ */ boGo: number }

const TRAN_CHU = 400_000;
const chuan = (s: string): string => s.slice(0, TRAN_CHU).replace(/\u001b\[[0-9;?]*[ -/]*[@-~]/g, '').replace(/\r\n?/g, '\n').replace(/\u00a0/g, ' ').normalize('NFC');
/** Tách dòng, bỏ khoảng trắng cuối dòng và các dòng trống cuối. */
export function tachDong(s: string): string[] { const d = chuan(s).split('\n').map((x) => x.trimEnd()); while (d.length && !d[d.length - 1]) d.pop(); return d; }

const LENH = '(?:java|javac|node|npm|npx|python3?|py|cat|cd|ls|dir|sh|bash|dotnet|mvn|gradle|git|docker|psql|echo|clear|cls)';
const NHAC: RegExp[] = [
  /^(?:\([\w.-]+\)\s*)?[\w.-]+@[\w.-]+[^%$#\n]*[%$#](?:\s.*)?$/, // lan@may src % … · root@web:~#
  /^PS [A-Za-z]:\\[^>]*>.*$/, /^[A-Za-z]:\\[^>]*>.*$/, // PowerShell, cmd
  /^(?:bash|sh|zsh)-[\d.]+[$#%](?:\s.*)?$/, /^[~/]\S*\s?[%$#❯](?:\s.*)?$/, /^[➜❯λ]\s.*$/,
  /^[$%](?:\s+(?:[A-Za-z_./~]\S*)(?:\s.*)?)?$/, new RegExp(`^[>#]\\s*${LENH}(?:\\s.*)?$`), /^>>>(?:\s.*)?$/,
];
/** "% of total" cũng mang dáng dấu nhắc: `%` hay `$` đứng đầu thì phải theo sau bằng tên lệnh quen hoặc đường dẫn. */
const laNhac = (d: string): boolean => { const x = d.trim(); if (/^[$%]\s+\S/.test(x)) return new RegExp(`^[$%]\\s+(?:${LENH}(?:\\s|$)|[.~/])`).test(x); return NHAC.some((r) => r.test(x)); };
const CHU_IDE: RegExp[] = [
  /^Process finished with exit code -?\d+$/, /^BUILD (?:SUCCESSFUL|FAILED)\b.*$/, /^(?:run|compile|init|deps-jar):$/, /^\.{0,3}\s*Program finished with exit code -?\d+$/i, /^Press (?:any key|ENTER) to (?:continue|exit).*$/i,
  /^\[(?:Running|Done)\]\s.*$/, /^=== Code (?:Execution Successful|Exited With Errors) ===$/, /^Last login: .*$/, /^"?(?:\/|[A-Za-z]:\\).*[/\\](?:java|javaw|node|python3?)(?:\.exe)?"?\s.*$/,
];
/** Bỏ dòng nhắc lệnh và chữ của IDE. Dòng nào có thật trong kết quả mẫu thì giữ. */
export function boDongLenh(dong: string[], mau: string[]): { dong: string[]; bo: number } {
  const co = new Set(mau.map((x) => x.trim())); const con = dong.filter((d) => !d.trim() || co.has(d.trim()) || !(laNhac(d) || CHU_IDE.some((r) => r.test(d.trim()))));
  return { dong: con, bo: dong.length - con.length };
}

/** Terminal in lại chữ người học gõ (kèm xuống dòng), kết quả mẫu thì không. Đi song song hai bên, gặp đúng dòng vừa gõ mà mẫu không có thì bỏ. */
export function boPhanGo(thay: string, mong: string, nhap: string): { chu: string; bo: number } {
  const go = chuan(nhap).replace(/\n$/, '').split('\n').map((x) => x.trimEnd()); let k = 0; let j = 0; let ra = ''; let i = 0;
  /** `g` rồi hết dòng ở vị trí `p`: trả vị trí đầu dòng kế, không thì -1. */
  const hetDong = (s: string, p: number, g: string): number => { if (!s.startsWith(g, p)) return -1; let q = p + g.length; if (g) while (s[q] === ' ' || s[q] === '\t') q += 1; return q >= s.length ? q : s[q] === '\n' ? q + 1 : -1; };
  while (i < thay.length) {
    if (k < go.length) { const q = hetDong(thay, i, go[k]); if (q >= 0 && hetDong(mong, j, go[k]) < 0) { i = q; k += 1; continue; } }
    if (thay[i] === mong[j]) j += 1; else if (thay[i] === '\n') { /* lệch dòng: đồng bộ lại ở đầu dòng kế của mẫu */ const x = mong.indexOf('\n', j); if (x >= 0) j = x + 1; }
    ra += thay[i]; i += 1;
  }
  return { chu: ra, bo: k };
}

/** Số trọn vẹn (cả dấu âm, dấu ngăn nghìn), từ trọn vẹn, hoặc một ký hiệu. */
const MANH = /-?\d+(?:[.,]\d+)*|[\p{L}\p{M}\p{N}_]+|[\s\S]/gu;
/** Bỏ các mảnh đầu và cuối giống nhau, còn lại là chỗ khác: "false" với "true", không phải "fals" với "tru". */
export function khacNhauTrongDong(a: string, b: string): DoanKhac {
  const x = a.match(MANH) ?? []; const y = b.match(MANH) ?? []; let i = 0; let d = 0; while (i < x.length && i < y.length && x[i] === y[i]) { d += x[i].length; i += 1; }
  let k = 0; let c = 0; while (k < x.length - i && k < y.length - i && x[x.length - 1 - k] === y[y.length - 1 - k]) { k += 1; c += x[x.length - k].length; }
  return { mong: [d, a.length - c], thay: [d, b.length - c] };
}
/** Hai giá trị có phần giống nhau thì trả chỗ khác để tô. Khác hẳn, hoặc một bên trống, thì null: tô hết cũng như không tô. */
export function doanLech(a: string, b: string): DoanKhac | null { if (!a || !b || a === b) return null; const r = khacNhauTrongDong(a, b); const giong = a.length - (r.mong[1] - r.mong[0]); return giong && giong * 4 >= Math.min(a.length, b.length) ? r : null; }
const boDau = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
function kieuLech(a: string, b: string): KieuLech {
  const trang = (s: string) => s.replace(/\s+/g, ''); if (trang(a) === trang(b)) return 'khoangTrang'; if (a.toLowerCase() === b.toLowerCase()) return 'hoaThuong'; if (boDau(a) === boDau(b)) return 'dauViet';
  const so = (s: string) => s.replace(/-?\d+(?:[.,]\d+)*/g, '#'); if (/\d/.test(a) && /\d/.test(b) && so(a) === so(b)) return 'so';
  const cau = (s: string) => trang(s.replace(/[\p{P}\p{S}]/gu, '')); if (cau(a) && cau(a) === cau(b)) return 'dauCau'; return 'noiDung';
}

/** Xếp hai bên cho thẳng hàng (dãy con chung dài nhất), để thiếu một dòng không làm đỏ cả phần sau. Dài quá thì so theo số dòng. */
function xepHang(mong: string[], thay: string[]): HangSo[] {
  let dau = 0; while (dau < mong.length && dau < thay.length && mong[dau] === thay[dau]) dau += 1; let cuoi = 0; while (cuoi < mong.length - dau && cuoi < thay.length - dau && mong[mong.length - 1 - cuoi] === thay[thay.length - 1 - cuoi]) cuoi += 1;
  const a = mong.slice(dau, mong.length - cuoi); const b = thay.slice(dau, thay.length - cuoi); const ra: HangSo[] = []; const giong = (i: number, j: number) => ra.push({ mong: mong[i], thay: thay[j], soMong: i + 1, soThay: j + 1, giong: true });
  const khac = (i0: number, i1: number, j0: number, j1: number) => { for (let k = 0; k < Math.max(i1 - i0, j1 - j0); k += 1) { const i = i0 + k < i1 ? dau + i0 + k : -1; const j = j0 + k < j1 ? dau + j0 + k : -1; const m = i < 0 ? null : mong[i]; const t = j < 0 ? null : thay[j]; ra.push({ mong: m, thay: t, soMong: i < 0 ? null : i + 1, soThay: j < 0 ? null : j + 1, giong: false, ...(m !== null && t !== null ? { doan: khacNhauTrongDong(m, t) } : {}) }); } };
  for (let i = 0; i < dau; i += 1) giong(i, i);
  if (a.length * b.length > 1_000_000) khac(0, a.length, 0, b.length);
  else {
    const n = a.length; const m = b.length; const w = m + 1; const L = new Uint16Array((n + 1) * w); for (let i = n - 1; i >= 0; i -= 1) for (let j = m - 1; j >= 0; j -= 1) L[i * w + j] = a[i] === b[j] ? L[(i + 1) * w + j + 1] + 1 : Math.max(L[(i + 1) * w + j], L[i * w + j + 1]);
    let i = 0; let j = 0; let i0 = 0; let j0 = 0; while (i < n && j < m) { if (a[i] === b[j]) { khac(i0, i, j0, j); giong(dau + i, dau + j); i += 1; j += 1; i0 = i; j0 = j; } else if (L[(i + 1) * w + j] >= L[i * w + j + 1]) i += 1; else j += 1; } khac(i0, n, j0, m);
  }
  for (let k = cuoi; k > 0; k -= 1) giong(mong.length - k, thay.length - k); return ra;
}

function soDong(mong: string[], thay: string[]): Pick<KetQuaSo, 'khop' | 'hang' | 'lech' | 'soLech'> {
  const hang = xepHang(mong, thay); const h = hang.find((x) => !x.giong); if (!h) return { khop: true, hang, lech: null, soLech: 0 };
  const lech: DongLech = h.thay === null ? { dong: h.soMong!, kieu: 'thieuDong', mong: h.mong, thay: null } : h.mong === null ? { dong: h.soThay!, kieu: 'thuaDong', mong: null, thay: h.thay } : { dong: h.soMong!, kieu: kieuLech(h.mong, h.thay), mong: h.mong, thay: h.thay, doan: h.doan };
  return { khop: false, hang, lech, soLech: hang.filter((x) => !x.giong).length };
}

/** Cùng một giá trị, mỗi nơi in một kiểu: JSON `["a",1]`, Node `[ 'a', 1 ]`, Python `True`. Bỏ nháy và khoảng trắng quanh dấu câu. */
const gonGiaTri = (s: string): string => s.trim().replace(/["'`]/g, '').replace(/\s*([[\]{},:])\s*/g, '$1').replace(/^True$/, 'true').replace(/^False$/, 'false').replace(/^None$/, 'null');
export function soKetQua(mongChu: string, thayChu: string, { nhap, giaTri }: { /** dữ liệu đề cho gõ vào */ nhap?: string | null; /** mẫu là giá trị hàm trả về, không phải chữ in ra */ giaTri?: boolean } = {}): KetQuaSo {
  const mong = tachDong(mongChu); const { dong, bo } = boDongLenh(chuan(thayChu).split('\n'), mong); /* còn nguyên khoảng trắng cuối dòng: lời nhắc "ID: " rồi gõ trống cần nó */ const tho = dong.join('\n'); const goc = tachDong(tho); while (goc.length && !goc[0] && mong[0]) goc.shift();
  if (!goc.length) return { khop: false, trong: true, hang: mong.map((m, i) => ({ mong: m, thay: null, soMong: i + 1, soThay: null, giong: false })), lech: null, soLech: mong.length, boLenh: bo, boGo: 0 };
  if (giaTri && goc.length === mong.length) goc.forEach((x, i) => { if (gonGiaTri(x) === gonGiaTri(mong[i])) goc[i] = mong[i]; });
  let tot = soDong(mong, goc); let boGo = 0;
  if (!tot.khop && nhap?.trim()) { const g = boPhanGo(tho, chuan(mongChu), nhap); if (g.bo) { const r = soDong(mong, tachDong(g.chu)); if (r.khop || r.soLech <= tot.soLech) { tot = r; boGo = g.bo; } } }
  return { ...tot, trong: false, boLenh: bo, boGo };
}

/* BÀI TỰ KIỂM (bộ Linux): khối kiểm chạy trên máy người học, dòng cuối in ĐẠT hoặc "CHƯA ĐẠT. …". Đề có kết quả mẫu đúng một chữ ĐẠT. */
/** Đúng chữ khối kiểm in ra, là dữ liệu nên bản tiếng Anh cũng giữ nguyên. */
export const DAT_VI = 'ĐẠT'; export const CHUA_DAT_VI = 'CHƯA ĐẠT';
export const laTuKiem = (mau: string): boolean => mau.normalize('NFC').trim() === DAT_VI;
const DONG_KIEM = /^(CHƯA )?ĐẠT(?:\.(?:\s.*)?)?$/; const DONG_LENH = /^(?:[$%#>]\s|\w*>\s|(?:if|then|else|elif|fi|for|do|done)\b|Lab: )|base64 -d|printf '/;
/** Dòng kết luận CUỐI CÙNG trong phần dán vào (dán nhiều lần chạy thì lần sau mới tính), và mấy dòng khối kiểm báo ngay trước nó. null = chưa có dòng nào. */
export function docTuKiem(chu: string): { dat: boolean | null; truoc: string[] } {
  const ds = tachDong(chu).map((x) => x.trim()); let i = ds.length - 1; while (i >= 0 && !DONG_KIEM.test(ds[i])) i -= 1; if (i < 0) return { dat: null, truoc: [] };
  const truoc: string[] = []; for (let k = i - 1; k >= 0 && truoc.length < 6; k -= 1) { if (laNhac(ds[k]) || DONG_LENH.test(ds[k]) || DONG_KIEM.test(ds[k])) break; if (ds[k]) truoc.unshift(ds[k]); } return { dat: !ds[i].startsWith(CHUA_DAT_VI), truoc };
}

/** Cặp [Việt, Anh]. */
export const dm = (vi: string, en: string): [vi: string, en: string] => [vi, en];
/** MỘT bước để thử tiếp, [Việt, Anh]. Không nhắc lại kết quả đúng, không viết hộ mã. */
export function goiY({ kieu, dong }: DongLech): [vi: string, en: string] {
  switch (kieu) {
    case 'thieuDong': return dm(`Dòng ${dong} chưa thấy in ra. Tìm lệnh in của dòng đó, xem nó có được chạy tới không.`, `Line ${dong} was never printed. Find the print for that line and check whether it is reached.`);
    case 'thuaDong': return dm(`Dòng ${dong} của bạn không có trong mẫu. Xem có lệnh in thử nào quên xoá không.`, `Line ${dong} of yours is not in the sample. Look for a debug print you forgot to remove.`);
    case 'khoangTrang': return dm(`Dòng ${dong} chỉ lệch khoảng trắng. Đếm lại dấu cách trong chuỗi in ra.`, `Line ${dong} differs only in spacing. Count the spaces in the string you print.`);
    case 'hoaThuong': return dm(`Dòng ${dong} chỉ lệch chữ hoa, chữ thường. So từng chữ cái với mẫu.`, `Line ${dong} differs only in upper and lower case. Compare it letter by letter with the sample.`);
    case 'dauViet': return dm(`Dòng ${dong} lệch dấu tiếng Việt. Kiểm tra chuỗi trong mã và bảng mã UTF-8 của tệp.`, `Line ${dong} differs in Vietnamese accents. Check the string in your code and that the file is UTF-8.`);
    case 'dauCau': return dm(`Dòng ${dong} chỉ lệch dấu câu hoặc ký hiệu. Nhìn kỹ dấu hai chấm, dấu phẩy, dấu chấm.`, `Line ${dong} differs only in punctuation. Look closely at colons, commas and full stops.`);
    case 'so': return dm(`Dòng ${dong} đúng chữ, lệch số. Tính tay lại số đó một lần, rồi in thử giá trị ngay trước khi nó đổi.`, `Line ${dong} has the right words but a wrong number. Work it out by hand once, then print the value just before it changes.`);
    default: return dm(`Dòng ${dong} khác nội dung. Xem nhánh nào trong mã đã in ra dòng này.`, `Line ${dong} has different text. Check which branch of your code printed it.`);
  }
}
