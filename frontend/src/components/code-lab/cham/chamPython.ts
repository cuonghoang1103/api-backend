/**
 * Máy chấm PYTHON trong trình duyệt — đề đa ngôn ngữ (07/12/2026). Spec: docs/codelab-authoring/DA-NGON-NGU.md.
 *
 *   - Pyodide (CPython → WASM) trong một Web Worker CỔ ĐIỂN (blob:), nạp `pyodide.js` từ CDN jsDelivr — cùng phiên bản và
 *     cùng lý do với hộp cát /chat (frontend/src/lib/pythonWorker.ts: không nhồi ~10 MB vào public/; CSP đã mở
 *     cdn.jsdelivr.net ở script-src + connect-src). Tải LƯỜI: chỉ khi người học chọn Python (`moTruocPython`) hoặc bấm chấm.
 *   - Harness Python sinh từ `kieu` của đề (daNgon.mjs › harnessPython): code người học chạy trong dict riêng có sẵn
 *     ListNode/TreeNode/typing; mỗi kiểm = một hay nhiều lời gọi; stdout gom riêng; đo `time.perf_counter` quanh lời gọi.
 *   - Tham số: kiểm dữ liệu ⇒ `du.args`; kiểm hiệu năng ⇒ chạy `goi` của đề (JS) ngay trên trang với hàm "bắt" (eval —
 *     CSP web có 'unsafe-eval'), rồi chạy lại `goi` với kết quả Python để ra bản tóm tắt so với `mongDoi`.
 *   - Quá giờ: Python trong WASM không ngắt được (SharedArrayBuffer cần cross-origin isolation — trang không bật) ⇒
 *     trang giữ trần GIỜ THẬT mỗi kiểm (12 s), quá ⇒ `terminate()` worker, kiểm đó "quá giờ", mở worker mới (Pyodide nạp lại
 *     từ cache trình duyệt ~1–3 s) chấm tiếp. Quá giờ 3 lần ⇒ bỏ phần còn lại.
 *   - App desktop: worker hộp cát không ra mạng + trang cấm eval ⇒ báo "chấm Python trên web".
 * Toàn vẹn: như JS — trình duyệt báo kết quả (codeLab.cham.ts).
 */
import { chayMaJs, danhGia, harnessPython, specCuaDe, thamSoKiem, type KetQuaTho, type SpecDaNgon } from './daNgon.mjs';
import type { Kiem, KetQuaKiem, TepMap, TestsJson } from './kieu';

const PYODIDE_VERSION = '314.0.5'; // khớp frontend/src/lib/pythonWorker.ts
const CDN = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;
/** Trần giờ THẬT mỗi kiểm (Pyodide chậm hơn V8 nhiều lần — kiểm hiệu năng của đề vẫn cách O(n²) cả trăm lần). */
export const TRAN_PY_MS = 12000;
const NAP_TOI_DA_MS = 90000;
const DONG_SAU_MS = 10 * 60 * 1000;

const WORKER_SRC = String.raw`
var py = null;
self.onmessage = function (ev) {
  var d = ev.data || {};
  (async function () {
    if (d.loai === 'mo') {
      importScripts(d.cdn + 'pyodide.js');
      py = await loadPyodide({ indexURL: d.cdn });
      return { san: true };
    }
    if (d.loai === 'nap') {
      py.runPython(d.harness);
      var f = py.globals.get('__ct_nap');
      try { return { nap: String(f(d.ma)) }; } finally { f.destroy && f.destroy(); }
    }
    if (d.loai === 'chay') {
      var g = py.globals.get('__ct_chay');
      try { return { kq: String(g(d.calls)) }; } finally { g.destroy && g.destroy(); }
    }
    return { loiMay: 'lệnh lạ' };
  })().then(function (r) { r.id = d.id; self.postMessage(r); }, function (e) {
    self.postMessage({ id: d.id, loiMay: String(e && e.message ? e.message : e) });
  });
};
`;

interface Phien {
  gui(du: Record<string, unknown>, hetMs: number): Promise<Record<string, unknown> | null>;
  huy(): void;
  san: Promise<{ loiMay?: string }>;
}

let phien: Phien | null = null;
let henDong: ReturnType<typeof setTimeout> | null = null;
let demTin = 0;

function moPhien(): Phien {
  const url = URL.createObjectURL(new Blob([WORKER_SRC], { type: 'application/javascript' }));
  const w = new Worker(url, { name: 'cl-python' });
  const cho = new Map<number, (v: Record<string, unknown> | null) => void>();
  let chet = false;
  w.onmessage = (ev: MessageEvent) => { const d = ev.data as { id: number }; cho.get(d.id)?.(d as unknown as Record<string, unknown>); cho.delete(d.id); };
  w.onerror = (ev: ErrorEvent) => { ev.preventDefault?.(); const loiMay = ev.message || 'Python worker hỏng'; cho.forEach((f) => f({ loiMay })); cho.clear(); };
  const gui = (du: Record<string, unknown>, hetMs: number) => {
    if (chet) return Promise.resolve(null);
    const id = ++demTin;
    return new Promise<Record<string, unknown> | null>((resolve) => {
      const hen = setTimeout(() => { cho.delete(id); resolve(null); }, hetMs);
      cho.set(id, (v) => { clearTimeout(hen); resolve(v); });
      w.postMessage({ id, ...du });
    });
  };
  const huy = () => { chet = true; w.terminate(); URL.revokeObjectURL(url); cho.forEach((f) => f(null)); cho.clear(); };
  const san = gui({ loai: 'mo', cdn: CDN }, NAP_TOI_DA_MS).then((r) => {
    if (!r) return { loiMay: 'nạp Python (Pyodide) quá lâu — mạng chậm? thử lại' };
    if (r.loiMay) return { loiMay: `không nạp được Python: ${String(r.loiMay)}` };
    return {};
  });
  return { gui, huy, san };
}

function layPhien(): Phien {
  if (henDong) { clearTimeout(henDong); henDong = null; }
  if (!phien) phien = moPhien();
  henDong = setTimeout(() => { phien?.huy(); phien = null; }, DONG_SAU_MS);
  return phien;
}

function boPhien() {
  phien?.huy();
  phien = null;
}

const trongApp = () => !!(globalThis as { __CT_HOP_CAT_WORKER__?: string }).__CT_HOP_CAT_WORKER__;

/** Mở trước Pyodide (người học vừa chọn Python) để lần chấm đầu không phải chờ tải ~10 MB. */
export function moTruocPython(): void {
  if (typeof window === 'undefined' || trongApp()) return;
  void layPhien().san;
}

/** Chấm bằng Python. `kiem` = kiểm mẫu (Chạy thử) hoặc bộ đủ (Nộp) — như chamJs. */
export async function chamPython(tj: TestsJson, kiem: Kiem[], files: TepMap, onTung?: (r: KetQuaKiem) => void): Promise<KetQuaKiem[]> {
  if (trongApp()) throw new Error('Chấm Python chạy trên web (cuongthai.com/code-lab) — app desktop chưa hỗ trợ. JavaScript/Java vẫn chấm được.');
  const spec: SpecDaNgon = specCuaDe(tj as unknown as { daNgon: { kieu: string; ham: string } });
  const ten = files['solution.py'] != null ? 'solution.py' : Object.keys(files).find((t) => /\.py$/i.test(t));
  const ma = ten ? files[ten] : '';
  if (!ma || !ma.trim()) throw new Error('Thiếu code Python (tệp solution.py).');
  const harness = harnessPython(spec);
  const out: KetQuaKiem[] = [];
  const ket = (k: Kiem, idx: number, r: Omit<KetQuaKiem, 'i'>) => {
    const kq: KetQuaKiem = { ...r, i: typeof k.i === 'number' ? k.i : idx, an: !!k.an, nhom: (k.nhom as string) ?? null, moTa: k.moTa };
    out.push(kq);
    onTung?.(kq);
  };

  let p = layPhien();
  let daNap = false;
  const napLai = async (): Promise<string | null> => {
    const s = await p.san;
    if (s.loiMay) return s.loiMay;
    const r = await p.gui({ loai: 'nap', harness, ma }, 30000);
    if (!r) return 'nạp code quá 30 giây (vòng lặp vô hạn ở cấp module?)';
    if (r.loiMay) return `lỗi máy chấm: ${String(r.loiMay)}`;
    const nap = String(r.nap ?? '');
    if (nap) {
      const o = JSON.parse(nap) as { loi: string; dong?: number | null };
      return `${o.loi}${o.dong ? ` (dòng ${o.dong})` : ''}`;
    }
    daNap = true;
    return null;
  };

  let soTle = 0;
  for (const [idx, k] of kiem.entries()) {
    if (soTle >= 3) { ket(k, idx, { dat: false, thay: 'không chạy — đã quá giờ ở 3 kiểm trước' }); continue; }
    let calls: string;
    try { calls = thamSoKiem(spec, k as never, chayMaJs); } catch (e) {
      ket(k, idx, { dat: false, thay: `đề lỗi: không sinh được tham số (${e instanceof Error ? e.message : String(e)})` });
      continue;
    }
    if (!daNap) {
      const loi = await napLai();
      if (loi) {
        // lỗi nạp (cú pháp, import…) ⇒ mọi kiểm trượt với cùng lý do — như lỗi biên dịch
        const conLai = kiem.slice(idx);
        conLai.forEach((k2, j) => ket(k2, idx + j, { dat: false, thay: loi }));
        if (/nạp Python|quá 30 giây|máy chấm/.test(loi)) boPhien();
        return out;
      }
    }
    const t0 = performance.now();
    const r = await p.gui({ loai: 'chay', calls }, TRAN_PY_MS);
    if (!r || r.loiMay) {
      // quá giờ (hoặc worker chết) ⇒ giết worker, mở cái mới cho kiểm sau
      const ms = Math.round(performance.now() - t0);
      boPhien();
      p = layPhien();
      daNap = false;
      if (!r) soTle++;
      const loiMay = r ? String(r.loiMay) : '';
      ket(k, idx, !r
        ? { dat: false, thay: `quá giờ (${ms} ms) — vòng lặp vô hạn hoặc thuật toán quá chậm?`, ms }
        : /call stack|too much recursion/i.test(loiMay)
          ? { dat: false, thay: 'RecursionError: đệ quy quá sâu (tràn ngăn xếp của Python trong trình duyệt, ~20 000 tầng) — viết bằng vòng lặp/ngăn xếp tự quản' }
          : { dat: false, thay: `lỗi máy chấm: ${loiMay}` });
      continue;
    }
    let tho: KetQuaTho;
    try { tho = JSON.parse(String(r.kq)) as KetQuaTho; } catch { tho = { loi: 'kết quả máy chấm hỏng' }; }
    const d = danhGia(spec, k as never, tho, chayMaJs);
    ket(k, idx, { dat: d.dat, ...(d.thay !== undefined ? { thay: d.thay } : {}), ...(d.mong !== undefined ? { mong: d.mong } : {}), ...(typeof tho.ms === 'number' ? { ms: Math.round(tho.ms * 100) / 100 } : {}) });
  }
  return out;
}
