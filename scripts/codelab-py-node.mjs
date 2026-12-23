/**
 * codelab-py-node.mjs — chạy máy chấm `py` bằng CPython thật lúc xuất đề (23/12/2026).
 * Cần Python 3.13 trở lên: đặt CODELAB_PY=/đường/dẫn/python (mặc định `python3`); đề dùng pydantic thì bản đó phải có pydantic.
 *
 *   kiemPyNode(ex, { sai: [{ ten, tep }], dung: [{ ten, tep }] }) ⇒ { loi, tomTat }   (điền luôn `mongDoi` và ví dụ vào ex)
 *   chayRepl(chuanBi, [biểu thức…]) ⇒ [chữ REPL hiện | tên lỗi]                        (đề "đoán kết quả")
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { HARNESS_PY, tepChinhPy } from '../frontend/src/components/code-lab/cham/pyHarness.mjs';

export const PY = process.env.CODELAB_PY || 'python3';
const TAM = fs.mkdtempSync(path.join(os.tmpdir(), 'ct-py-'));
process.on('exit', () => fs.rmSync(TAM, { recursive: true, force: true }));
let daSoat = false;
function chayPy(ma, vao, hetMs = 60000) {
  if (!daSoat) {
    const v = spawnSync(PY, ['-c', 'import sys; print(sys.version_info >= (3, 13))'], { encoding: 'utf8' });
    if (v.stdout?.trim() !== 'True') throw new Error(`cần Python 3.13+ — đặt CODELAB_PY=/đường/dẫn/python (đang dùng: ${PY})`);
    daSoat = true;
  }
  const tep = path.join(TAM, 'may.py');
  fs.writeFileSync(tep, ma);
  const r = spawnSync(PY, ['-B', tep], { input: vao, encoding: 'utf8', cwd: TAM, timeout: hetMs, killSignal: 'SIGKILL', maxBuffer: 1 << 28, env: { PATH: process.env.PATH, HOME: process.env.HOME, PYTHONUTF8: '1' } });
  if (r.status !== 0) throw new Error(`Python thoát ${r.status ?? r.signal}: ${String(r.stderr).slice(-1500)}`);
  return JSON.parse(r.stdout);
}
const VONG = `${HARNESS_PY}
import subprocess, threading
_d = __json.loads(__sys.stdin.read())
_ra = []
for _v in _d:
    _ra.append(__ct_mot(_v))
__sys.__stdout__.write(__json.dumps(_ra, ensure_ascii=False))
`;
const chay1 = (tj, tep, hetMs) => chayPy(VONG, JSON.stringify(tj.kiem.map((kiem) => ({ tep, tepDe: tj.tepDe ?? {}, tepChinh: tepChinhPy(tj), kiem, goc: path.join(fs.realpathSync(TAM), 'bai') }))), hetMs);
/** Bài có thể lặp vô hạn (sai mẫu "quên tăng biến", đọc hết nguồn vô tận): cắt sau 6 giây, quá giờ cũng là trượt. */
const chayAn = (tj, tep) => { try { return chay1(tj, tep, 6000); } catch (e) { if (/ETIMEDOUT|SIGKILL/.test(e.message)) return [{ dat: false, thay: 'quá giờ' }]; throw e; } };
const map = (ds) => Object.fromEntries(ds.map((b) => [b.name, b.code]));

export function kiemPyNode(ex, { sai = [], dung = [] } = {}) {
  const tj = ex.testsJson; const loi = []; const giai = map(ex.solutionCodeJson);
  const chuan = chay1({ ...tj, kiem: tj.kiem.map(({ mongDoi: _bo, ...k }) => k) }, giai);
  chuan.forEach((r, i) => {
    const k = tj.kiem[i]; const nhan = `#${i + 1} ${typeof k.moTa === 'object' ? k.moTa.en : k.moTa}`;
    if (!r.dat) { loi.push(`lời giải trượt ${nhan}: ${r.thay}`); return; }
    const ra = k.kiem === 'chay' ? r.ra : k.kiem === 'goi' && !k.nem ? r.repr : null;
    if (ra == null) return;
    // tác giả tự ghi `mongDoi` ⇒ là phép kiểm độc lập với lời giải
    if (k.mongDoi !== undefined && String(k.mongDoi).trim() !== ra.trim()) loi.push(`${nhan}: đề ghi ${k.mongDoi}, lời giải ra ${ra}`);
    if (!(k.kiem === 'chay' && k.boQuaRa)) k.mongDoi = ra;
  });
  if (loi.length) return { loi, tomTat: '' };
  chay1(tj, giai).forEach((r, i) => { if (!r.dat) loi.push(`lời giải trượt #${i + 1} khi so với chính nó: ${r.thay} ${r.ghiChu ?? ''} (kết quả không phải giá trị viết ra được?)`); });
  const truot = (r) => r.map((x, i) => (x.dat ? 0 : i + 1)).filter(Boolean);
  const dau = chayAn(tj, map(ex.starterCodeJson));
  if (!truot(dau).length) loi.push('code khởi đầu đạt hết');
  const bat = [];
  for (const s of sai) { const t = truot(chayAn(tj, { ...giai, ...s.tep })); if (!t.length) loi.push(`bài SAI mẫu lọt: ${s.ten}`); else bat.push(t); }
  for (const s of dung) { const kq = chayAn(tj, { ...giai, ...s.tep }); const t = truot(kq); if (t.length) loi.push(`bài ĐÚNG mẫu bị chấm oan: ${s.ten} ở kiểm ${t}: ${kq[t[0] - 1].thay}`); }
  if (!ex.examplesJson.length) {
    for (const k of tj.kiem.filter((x) => !x.an && x.kiem !== 'ma').slice(0, 3)) {
      ex.examplesJson.push(k.kiem === 'goi' ? { input: [k.truoc, k.goi].filter(Boolean).join('\n'), output: k.nem ? `${k.nem}` : k.mongDoi } : { input: [k.doiSo?.length ? `python3 ${tepChinhPy(tj)} ${k.doiSo.join(' ')}` : null, k.nhap].filter(Boolean).join('\n') || `python3 ${k.tep ?? tepChinhPy(tj)}`, output: k.mongDoi ?? '' });
    }
  }
  const mot = sai.length ? bat.filter((t) => t.length === 1).length : 0;
  return { loi, tomTat: `sai mẫu ${bat.length}/${sai.length} bị bắt (${mot} chỉ bởi một kiểm) · đúng mẫu ${dung.length}` };
}

export function chayRepl(chuanBi, cau) {
  return chayPy(`
import sys, json, io, contextlib
d = json.loads(sys.stdin.read())
ns = {}
exec(d["dau"], ns)
ra = []
for c in d["cau"]:
    buf = io.StringIO()
    try:
        with contextlib.redirect_stdout(buf):
            try:
                v = eval(c, ns)
                kq = "" if v is None else repr(v)
            except SyntaxError:
                exec(c, ns); kq = ""
        ra.append((buf.getvalue().rstrip("\\n") + ("\\n" if buf.getvalue() and kq else "") + kq))
    except Exception as e:
        ra.append(type(e).__name__)
sys.stdout.write(json.dumps(ra, ensure_ascii=False))
`, JSON.stringify({ dau: chuanBi, cau }));
}
