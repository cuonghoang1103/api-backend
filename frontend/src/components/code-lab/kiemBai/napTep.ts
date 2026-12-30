/**
 * MỞ TỆP BÀI LÀM TỪ MÁY (30/12/2026): một tệp, nhiều tệp hoặc một .zip, đọc NGAY trong trình duyệt, không gửi đi đâu.
 * `docCacTep` đọc + lọc, `ghepTep` xếp vào đúng tên tệp của đề. Cùng luật bỏ rác với bản nạp zip ở máy chủ
 * (src/services/codeLab.workspace.service.ts): thư mục build, .git, nbproject, rác macOS không vào khung soạn.
 */
import type { CodeBlock } from '@/types/code-lab';
import type { NgonLam } from '../luotNop';

/** Phần của `File` mà ta cần (test đưa tệp giả vào). */
export interface TepMay { name: string; size: number; arrayBuffer: () => Promise<ArrayBuffer>; webkitRelativePath?: string }
export type LyDoBo = 'quaLon' | 'quaNhieu' | 'loaiKhac' | 'nhiPhan' | 'bangMa' | 'zipHong';
export interface KetQuaDoc { tep: Array<{ name: string; code: string }>; bo: Array<{ ten: string; lyDo: LyDoBo }> }

export const TRAN_TEP = 200 * 1024; export const TRAN_SO_TEP = 120; const TRAN_TONG = 4 * 1024 * 1024; const TRAN_ZIP = 12 * 1024 * 1024; const TRAN_MUC = 2000;
const NHAN = /(?:\.(?:java|kt|js|mjs|cjs|jsx|ts|mts|tsx|py|sql|html?|css|scss|vue|json|md|txt|in|out|csv|xml|ya?ml|properties|gradle|sh|bash|ps1|bat|c|h|cc|cpp|hpp|cs|go|rs|php|rb|swift)|(?:^|\/)(?:Dockerfile|Makefile|\.gitignore|\.dockerignore))$/i;
/** Danh sách cho ô chọn tệp. Điện thoại không biết đuôi .java nên kèm text/*. */
export const DUOI_NHAN = '.java,.js,.mjs,.jsx,.ts,.tsx,.py,.sql,.html,.css,.json,.md,.txt,.csv,.xml,.yml,.yaml,.sh,.cs,.zip,text/*,application/zip';
const RAC = /(^|\/)(target|build|out|bin|dist|node_modules|__pycache__|\.git|\.idea|\.vscode|\.settings|nbproject|__MACOSX)(\/|$)|(^|\/)\._|(^|\/)\.DS_Store$/;

/** Tên an toàn, dạng đường dẫn trong bài. Rỗng = không dùng được. */
export function tenSach(raw: string): string {
  const p = raw.normalize('NFC').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\\/g, '/').replace(/^[A-Za-z]:/, '').split('/').map((x) => x.trim()).filter((x) => x && x !== '.' && x !== '..').join('/');
  return p.length > 160 ? p.slice(-160).replace(/^\/+/, '') : p;
}

/** Bytes → chữ. Nhận UTF-8 (có hay không BOM) và UTF-16 có BOM (Notepad cũ). */
export function docChu(b: Uint8Array): { chu: string } | { loi: 'nhiPhan' | 'bangMa' } {
  const xong = (s: string) => ({ chu: s.replace(/^\ufeff/, '').replace(/\r\n?/g, '\n') });
  if (b[0] === 0xff && b[1] === 0xfe) return xong(new TextDecoder('utf-16le').decode(b)); if (b[0] === 0xfe && b[1] === 0xff) return xong(new TextDecoder('utf-16be').decode(b));
  if (b.subarray(0, 8000).includes(0)) return { loi: 'nhiPhan' };
  try { return xong(new TextDecoder('utf-8', { fatal: true }).decode(b)); } catch { const dk = b.subarray(0, 8000).filter((x) => x < 32 && x !== 9 && x !== 10 && x !== 13 && x !== 12).length; return { loi: dk > 2 ? 'nhiPhan' : 'bangMa' }; }
}

class QuaLon extends Error {}
/** Giải nén deflate, dừng ngay khi vượt trần: kích thước ghi trong zip không đáng tin. */
async function giaiNen(b: Uint8Array, tran: number): Promise<Uint8Array> {
  const s = new Blob([b as BlobPart]).stream().pipeThrough(new DecompressionStream('deflate-raw' as CompressionFormat)).getReader(); const phan: Uint8Array[] = []; let co = 0;
  for (;;) { const { done, value } = await s.read(); if (done) break; co += value.length; if (co > tran) { void s.cancel().catch(() => {}); throw new QuaLon(); } phan.push(value); }
  const ra = new Uint8Array(co); let v = 0; for (const p of phan) { ra.set(p, v); v += p.length; } return ra;
}
interface MucZip { ten: string; cach: number; vao: number; nen: number }
/** Đọc mục lục .zip. Có mật khẩu, zip64 hoặc hỏng thì ném lỗi. */
function mucLucZip(b: Uint8Array): MucZip[] {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let e = b.length - 22; const het = Math.max(0, b.length - 65_558); while (e >= het && v.getUint32(e, true) !== 0x06054b50) e -= 1; if (e < het) throw new Error('zip');
  const so = v.getUint16(e + 10, true); let p = v.getUint32(e + 16, true); if (so > TRAN_MUC || p === 0xffffffff) throw new Error('zip'); const ra: MucZip[] = [];
  for (let i = 0; i < so; i += 1) { if (v.getUint32(p, true) !== 0x02014b50 || v.getUint16(p + 8, true) & 1) throw new Error('zip'); const n = v.getUint16(p + 28, true); const ten = new TextDecoder().decode(b.subarray(p + 46, p + 46 + n)); ra.push({ ten: ten.replace(/\\/g, '/'), cach: v.getUint16(p + 10, true), nen: v.getUint32(p + 20, true), vao: v.getUint32(p + 42, true) }); p += 46 + n + v.getUint16(p + 30, true) + v.getUint16(p + 32, true); }
  return ra.filter((m) => !m.ten.endsWith('/'));
}
async function layMuc(b: Uint8Array, m: MucZip): Promise<Uint8Array> {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength); if (v.getUint32(m.vao, true) !== 0x04034b50) throw new Error('zip'); const dau = m.vao + 30 + v.getUint16(m.vao + 26, true) + v.getUint16(m.vao + 28, true); const du = b.subarray(dau, dau + m.nen);
  if (m.cach === 8) return giaiNen(du, TRAN_TEP); if (m.cach !== 0) throw new Error('zip'); if (du.length > TRAN_TEP) throw new QuaLon(); return du;
}

export async function docCacTep(ds: readonly TepMay[]): Promise<KetQuaDoc> {
  const ra: KetQuaDoc = { tep: [], bo: [] }; let tong = 0; const bo = (ten: string, lyDo: LyDoBo) => { ra.bo.push({ ten, lyDo }); };
  const nhan = (ten: string, b: Uint8Array) => { if (b.length > TRAN_TEP) return bo(ten, 'quaLon'); if (ra.tep.length >= TRAN_SO_TEP || tong + b.length > TRAN_TONG) return bo(ten, 'quaNhieu'); const c = docChu(b); if ('loi' in c) return bo(ten, c.loi); tong += b.length; const cu = ra.tep.findIndex((t) => t.name === ten); if (cu >= 0) ra.tep[cu] = { name: ten, code: c.chu }; else ra.tep.push({ name: ten, code: c.chu }); return undefined; };
  for (const f of ds.slice(0, TRAN_MUC)) {
    const ten = tenSach(f.webkitRelativePath || f.name) || '?';
    if (/\.zip$/i.test(ten)) {
      if (f.size > TRAN_ZIP) { bo(ten, 'quaLon'); continue; }
      try {
        const b = new Uint8Array(await f.arrayBuffer()); const muc = mucLucZip(b).filter((m) => !m.ten.split('/').includes('..')); const giu = muc.filter((m) => !RAC.test(m.ten) && NHAN.test(m.ten)); const goc = giu[0]?.ten.split('/')[0]; const cat = goc && giu.every((m) => m.ten.startsWith(`${goc}/`)) && goc !== 'src' ? goc.length + 1 : 0;
        if (!giu.length) { bo(ten, 'loaiKhac'); continue; }
        for (const m of giu) { const t = tenSach(m.ten.slice(cat)); if (!t) continue; if (ra.tep.length >= TRAN_SO_TEP) { bo(t, 'quaNhieu'); continue; } try { nhan(t, await layMuc(b, m)); } catch (e) { if (!(e instanceof QuaLon)) throw e; bo(t, 'quaLon'); } }
      } catch { bo(ten, 'zipHong'); }
      continue;
    }
    if (RAC.test(ten)) continue; if (!NHAN.test(ten)) { bo(ten, 'loaiKhac'); continue; } if (f.size > TRAN_TEP) { bo(ten, 'quaLon'); continue; }
    try { nhan(ten, new Uint8Array(await f.arrayBuffer())); } catch { bo(ten, 'nhiPhan'); }
  }
  return ra;
}

const duoi = (n: string) => /\.([a-z0-9]+)$/i.exec(n)?.[1].toLowerCase() ?? ''; const cuoiTen = (n: string) => n.slice(n.lastIndexOf('/') + 1); const HO_JS = ['js', 'mjs', 'cjs', 'jsx', 'ts', 'mts', 'tsx']; const cungHo = (a: string, b: string) => duoi(a) === duoi(b) || (HO_JS.includes(duoi(a)) && HO_JS.includes(duoi(b)));
const TEN: Record<string, string> = { js: 'javascript', mjs: 'javascript', cjs: 'javascript', jsx: 'javascript', ts: 'typescript', mts: 'typescript', tsx: 'typescript', py: 'python', md: 'markdown', yml: 'yaml', htm: 'html', kt: 'kotlin', cs: 'csharp', sh: 'bash' };
const CO = new Set(['java', 'sql', 'html', 'css', 'scss', 'json', 'xml', 'yaml', 'go', 'php', 'c', 'cpp']); const ngonCua = (n: string) => TEN[duoi(n)] ?? (CO.has(duoi(n)) ? duoi(n) : 'text');
/** Dữ liệu kiểm và bộ tự chấm đi kèm đề: giữ bản gốc, mở cả thư mục bài vào cũng không đè. */
const cuaDe = (n: string) => /^(?:tests|kiem)\//.test(n) || n === 'cham.mjs';

export interface KetQuaGhep { files: CodeBlock[]; /** đã thay */ thay: Array<{ tu: string; vao: string }>; them: string[]; /** tệp của đề, giữ bản gốc */ giuGoc: string[]; /** máy chấm không dùng tới */ boQua: string[]; /** đề nhiều ngôn ngữ: chuyển sang ngôn ngữ này */ ngon: NgonLam | null }
/** Xếp các tệp vừa mở vào bài. Không sửa mảng cũ. */
export function ghepTep(hienTai: CodeBlock[], moi: ReadonlyArray<{ name: string; code: string }>, { ngonCo = [] }: { ngonCo?: readonly NgonLam[] } = {}): KetQuaGhep {
  const r: KetQuaGhep = { files: hienTai.map((f) => ({ ...f })), thay: [], them: [], giuGoc: [], boQua: [], ngon: null }; const dat = (i: number, t: { name: string; code: string }) => { r.files[i] = { ...r.files[i], code: t.code }; r.thay.push({ tu: t.name, vao: r.files[i].name }); };
  let ds = [...moi];
  if (ngonCo.length) {
    // Máy chấm đề nhiều ngôn ngữ chỉ đọc một tệp: Solution.java, solution.py hoặc tệp JS của đề.
    const mot = (n: 'java' | 'python', d: string, ten: string, coLop: RegExp) => { const cung = ds.filter((t) => duoi(t.name) === d); if (!cung.length || !ngonCo.includes(n)) return; const chon = cung.find((t) => cuoiTen(t.name).toLowerCase() === ten.toLowerCase()) ?? cung.find((t) => coLop.test(t.code)) ?? cung[0]; const i = r.files.findIndex((f) => duoi(f.name) === d); if (i >= 0) dat(i, chon); else { r.files.push({ name: ten, language: n, code: chon.code }); r.thay.push({ tu: chon.name, vao: ten }); } r.boQua.push(...cung.filter((t) => t !== chon).map((t) => t.name)); r.ngon ??= n; ds = ds.filter((t) => !cung.includes(t)); };
    mot('java', 'java', 'Solution.java', /\bclass\s+Solution\b/); mot('python', 'py', 'solution.py', /\bclass\s+Solution\b|^def\s/m); if (!r.ngon && ds.some((t) => HO_JS.includes(duoi(t.name)))) r.ngon = 'javascript';
  }
  const ma = r.files.map((f, i) => ({ f, i })).filter(({ f }) => !cuaDe(f.name) && !['md', 'txt', 'json', 'in', 'out'].includes(duoi(f.name)));
  for (const t of ds) {
    const chinh = r.files.findIndex((f) => f.name.toLowerCase() === t.name.toLowerCase()); if (cuaDe(t.name) && chinh >= 0) { r.giuGoc.push(t.name); continue; } if (chinh >= 0) { dat(chinh, t); continue; }
    const ten = cuoiTen(t.name).toLowerCase(); const trung = r.files.map((f, i) => ({ f, i })).filter(({ f }) => !cuaDe(f.name) && cuoiTen(f.name).toLowerCase() === ten); if (trung.length === 1) { dat(trung[0].i, t); continue; }
    const cung = ma.filter(({ f }) => cungHo(f.name, t.name)); if (cung.length === 1 && ds.filter((x) => cungHo(x.name, t.name)).length === 1 && duoi(t.name) !== 'java') { dat(cung[0].i, t); continue; }
    const thuMuc = t.name.includes('/') || !cung.length ? '' : cung[0].f.name.slice(0, cung[0].f.name.lastIndexOf('/') + 1); const vao = thuMuc + t.name; r.files.push({ name: vao, language: ngonCua(t.name), code: t.code }); r.them.push(vao);
  }
  return r;
}
