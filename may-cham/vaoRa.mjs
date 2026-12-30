/**
 * CHẤM JAVA KIỂU "NHIỀU TỆP, ĐỌC BÀN PHÍM, SO CHỮ IN RA" (30/12/2026) cho PRO192, CSD201.
 *
 *   yêu cầu  { ngon: 'java-vao-ra', main, release?, tep: { 'src/Main.java': '…' }, cham?: { 'cham/Kiem.java': '…' }, chung?: { ma: { 'data.txt': '…' } },
 *              kiem: [{ i, an, vao, ra, tep? } | { i, luat }], tranMs }
 *   kết quả  { ok, bienDich: { ok, loi? }, ketQua: [{ i, dat, thay?, loi?, ms?, tle? }], ms, mayMs }   (kiểm ẩn: không có thay, loi)
 *
 * Tệp này là phần THUẦN: kiểm yêu cầu, thứ tự chạy, so chữ, soát luật. Chỗ thật sự chạy javac/java là `mt` (môi trường):
 *   mt.bienDich({ tep, release })            ⇒ { ma, out, err, quaGio }
 *   mt.chayCa({ main, vao, tep, giay })      ⇒ { ma, out, err, quaGio, tranOut, ms }
 * Ở máy chấm, `mt` là một khe container (hop.mjs); lúc soát đề trên Mac là java có sẵn (scripts/kiem-java-vao-ra.mjs). Cùng một bộ luật cho cả hai.
 *
 * Chữ mong đợi KHÔNG BAO GIỜ vào hộp cát, chữ gõ vào đi thẳng qua stdin của đúng ca đang chạy: bài làm không đọc trước được ca khác.
 * Máy trục trặc hay quá tải thì ném lỗi có `ma` để web báo "chưa chấm được", không bao giờ biến thành "bài sai".
 */
import vm from 'node:vm';
import { chamLuat } from './luat.mjs';

export const NGON = 'java-vao-ra';
const TEN = '[A-Za-z_][A-Za-z0-9_]{0,63}';
/** Chỉ .java dưới đúng một gốc, không "..", không đường dẫn tuyệt đối, không dấu cách. */
const tenTep = (goc) => new RegExp(`^${goc}/(?:${TEN}/){0,6}${TEN}\\.java$`);
const RE_SRC = tenTep('src'); const RE_CHAM = tenTep('cham');
const RE_MAIN = new RegExp(`^${TEN}(?:\\.${TEN}){0,6}$`);
const RE_DU_LIEU = /^(?!.*\.\.)(?:[A-Za-z0-9_][A-Za-z0-9_.-]{0,63}\/){0,4}[A-Za-z0-9_][A-Za-z0-9_.-]{0,63}$/;
export const TRAN = { soTep: 80, motTep: 100 * 1024, tongTep: 200 * 1024, soKiem: 60, motCa: 256 * 1024, tongChay: 55_000, soQuaGio: 2, thay: 20_000 };

const laMap = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
/** null = được; chuỗi = lý do từ chối. */
export function kiemTep(tep, re) {
  if (!laMap(tep)) return 'thiếu tệp'; const ds = Object.entries(tep); if (ds.length > TRAN.soTep) return `quá ${TRAN.soTep} tệp`; let tong = 0; const thuong = new Set();
  for (const [ten, ma] of ds) {
    if (!re.test(ten)) return `tên tệp không dùng được: ${String(ten).slice(0, 80)}`; if (typeof ma !== 'string') return 'nội dung tệp sai kiểu';
    const co = Buffer.byteLength(ma); if (co > TRAN.motTep) return `tệp quá lớn: ${ten}`; tong += co; const t = ten.toLowerCase(); if (thuong.has(t)) return `trùng tên tệp: ${ten}`; thuong.add(t);
  }
  return tong > TRAN.tongTep ? 'tổng các tệp quá lớn' : null;
}
export function kiemYeuCau(yc) {
  if (!Object.keys(yc.tep ?? {}).length) return 'thiếu code'; const a = kiemTep(yc.tep, RE_SRC) ?? (yc.cham ? kiemTep(yc.cham, RE_CHAM) : null); if (a) return a;
  if (typeof yc.main !== 'string' || !RE_MAIN.test(yc.main)) return 'main sai'; if (yc.release != null && ![8, 11, 17, 21].includes(yc.release)) return 'release sai';
  if (yc.chung != null) { if (!laMap(yc.chung)) return 'chung sai'; for (const m of Object.values(yc.chung)) { if (!laMap(m)) return 'chung sai'; for (const [t, s] of Object.entries(m)) if (!RE_DU_LIEU.test(t) || typeof s !== 'string' || s.length > TRAN.motCa) return 'tệp dữ liệu sai'; } }
  if (!Array.isArray(yc.kiem) || !yc.kiem.length || yc.kiem.length > TRAN.soKiem) return 'kiem sai';
  for (const k of yc.kiem) { if (!laMap(k)) return 'kiem sai'; if (k.luat) { if (!laMap(k.luat)) return 'luật sai'; continue; } if (typeof k.vao !== 'string' || typeof k.ra !== 'string' || k.vao.length > TRAN.motCa || k.ra.length > TRAN.motCa) return 'ca sai'; if (k.tep != null && !laMap(yc.chung?.[k.tep])) return 'ca trỏ tệp không có'; }
  return null;
}

/** Tách dòng để so: bỏ khoảng trắng cuối dòng, kiểu xuống dòng Windows, dòng trống cuối. Giống hệt `norm` trong cham.mjs. */
export function chuanDong(s) { const d = String(s).replace(/\r\n?/g, '\n').split('\n').map((x) => { let n = x.length; while (n && (x[n - 1] === ' ' || x[n - 1] === '\t')) n -= 1; return x.slice(0, n); }); while (d.length && !d[d.length - 1]) d.pop(); return d; }
export const giongNhau = (a, b) => { const x = chuanDong(a); const y = chuanDong(b); return x.length === y.length && x.every((d, i) => d === y[i]); };

const loiMay = (chu, ma) => Object.assign(new Error(chu), { ma });
const HONG_DOCKER = /Error response from daemon|OCI runtime|Cannot connect to the Docker daemon|No such container|is not running/;
const soatLuat = (tep, luat) => vm.runInNewContext('chay()', { chay: () => chamLuat(tep, luat) }, { timeout: 3000 });
const donLoi = (s) => { const t = String(s).replace(/\/(?:in|tmp)\/(?:r\/)?/g, '').replace(/\r/g, '').trim(); return t.length > 6000 ? `${t.slice(0, 6000)}\n…` : t; };
const loiChay = (s) => donLoi(s).split('\n').filter(Boolean).slice(0, 6).join('\n').slice(0, 1200);

export async function chamVaoRa(yc, mt) {
  const t0 = Date.now(); const tranMs = Math.max(1000, Math.min(15000, Number(yc.tranMs) || 8000)); const giay = Math.ceil(tranMs / 1000); const mayMs = { bienDich: 0, chay: 0, lanChay: 0 };
  const bd = await mt.bienDich({ tep: { ...yc.tep, ...(yc.cham ?? {}) }, release: yc.release ?? null }); mayMs.bienDich = Date.now() - t0;
  if (bd.ma !== 0) {
    if (bd.quaGio || bd.ma === 137 || HONG_DOCKER.test(bd.err)) throw loiMay('Biên dịch chưa xong, máy đang quá tải', 'BAN');
    return { ok: true, bienDich: { ok: false, loi: donLoi(bd.err || bd.out) }, ketQua: [], ms: Date.now() - t0, mayMs };
  }
  const src = Object.fromEntries(Object.entries(yc.tep).map(([t, s]) => [t.slice(4), s])); const ketQua = []; let quaGio = 0; const tc = Date.now(); let oom = false;
  for (const [n, k] of yc.kiem.entries()) {
    const i = k.i ?? n;
    if (k.luat) { let cho; try { cho = soatLuat(src, k.luat); } catch { throw loiMay('Soát luật mã nguồn chưa xong', 'BAN'); } ketQua.push({ i, dat: cho.length === 0, ...(cho.length ? { loi: `${cho.slice(0, 5).join(', ')}${cho.length > 5 ? ` (+${cho.length - 5})` : ''}` } : {}) }); continue; }
    if (quaGio >= TRAN.soQuaGio) { ketQua.push({ i, dat: false, tle: true, ...(k.an ? {} : { loi: 'CHUA_CHAY' }) }); continue; }
    if (Date.now() - tc > TRAN.tongChay) throw loiMay('Chưa chạy hết các ca, máy đang quá tải', 'BAN');
    const r = await mt.chayCa({ main: yc.main, vao: k.vao, tep: k.tep != null ? yc.chung[k.tep] : {}, giay }); mayMs.lanChay += 1;
    if (HONG_DOCKER.test(r.err) || (r.quaGio && r.ms < giay * 1000)) throw loiMay('Hộp chạy bài vừa hỏng', 'BAN');
    const cham = r.ms >= giay * 1000 && r.ma !== 0; if (cham) quaGio += 1; if (r.ma === 137 && !cham && !r.tranOut) oom = true;
    const loi = r.tranOut ? 'IN_QUA_NHIEU' : cham ? 'QUA_GIO' : r.ma === 137 ? 'HET_BO_NHO' : r.ma !== 0 || /Exception in thread|^Exception|Error: /m.test(r.err) ? `SAP\n${loiChay(r.err) || `exit ${r.ma}`}` : null;
    const dat = !loi && giongNhau(k.ra, r.out);
    ketQua.push({ i, dat, ms: r.ms, ...(cham ? { tle: true } : {}), ...(k.an ? {} : { thay: r.out.slice(0, TRAN.thay), ...(loi ? { loi } : {}) }) });
  }
  mayMs.chay = Date.now() - tc; return { ok: true, bienDich: { ok: true }, ketQua, ms: Date.now() - t0, mayMs, ...(oom ? { oom: true } : {}) };
}
