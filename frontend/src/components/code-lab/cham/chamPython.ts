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
 *   - Dùng chung cho đề đa ngôn ngữ (tệp này) và bài Python thuần (chamPy.ts): MỘT worker, một trần giờ, một nút Dừng (`dungPython`).
 *   - App desktop (23/12/2026): worker tĩnh `/hop-cat-python.js` nạp Pyodide đi kèm bản cài, CSP riêng (desktop/src/main/security.ts).
 *   - Khoá sau khi nạp xong: worker mất fetch, WebSocket, IndexedDB, cache… (`KHOA_WORKER`) ⇒ mã người học không gọi API bằng
 *     cookie của trang, không đọc kho dữ liệu nào. localStorage và DOM vốn không có trong worker.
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

/**
 * Phần xử lý tin nhắn, dùng nguyên văn ở hai nơi: worker blob của web (dưới đây) và desktop/src/renderer/public/hop-cat-python.js
 * (test pyWorker.test.ts so hai bản). Trước nó phải có hàm `napPyodide(d)` trả về đối tượng pyodide.
 */
export const XU_LY_WORKER = String.raw`var py = null;
function khoa() {
  ['fetch', 'XMLHttpRequest', 'WebSocket', 'WebSocketStream', 'WebTransport', 'EventSource', 'indexedDB', 'caches', 'cookieStore', 'importScripts',
    'Worker', 'SharedWorker', 'BroadcastChannel', 'navigator'].forEach(function (ten) {
    for (var o = self; o; o = Object.getPrototypeOf(o)) { try { delete o[ten]; } catch (e) { /* không xoá được thì che ở dưới */ } }
    try { Object.defineProperty(self, ten, { value: undefined, writable: false, configurable: false }); } catch (e) { /* đã khoá */ }
  });
}
self.onmessage = function (ev) {
  var d = ev.data || {};
  (async function () {
    if (d.loai === 'mo') {
      py = await napPyodide(d);
      if (d.goi && d.goi.length) await py.loadPackage(d.goi);
      khoa();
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
    if (d.loai === 'nap-py') { py.runPython(d.harness); return { nap: '' }; }
    if (d.loai === 'chay-py') {
      var h = py.globals.get('__ct_py');
      try { return { kq: String(h(d.du)) }; } finally { h.destroy && h.destroy(); }
    }
    return { loiMay: 'lệnh lạ' };
  })().then(function (r) { r.id = d.id; self.postMessage(r); }, function (e) {
    self.postMessage({ id: d.id, loiMay: String(e && e.message ? e.message : e) });
  });
};
`;
const WORKER_SRC = String.raw`
async function napPyodide(d) { importScripts(d.cdn + 'pyodide.js'); return loadPyodide({ indexURL: d.cdn }); }
` + XU_LY_WORKER;

interface Phien {
  gui(du: Record<string, unknown>, hetMs: number): Promise<Record<string, unknown> | null>;
  huy(): void;
  san: Promise<{ loiMay?: string }>;
  /** Gói đã nạp trước khi khoá mạng; đề cần gói khác ⇒ mở phiên mới. */
  goi: string[];
}

/** 'tai' = đang tải Pyodide (~10 MB lần đầu) — trang đề hiện dòng báo. */
export type TrangThaiPython = 'chua' | 'tai' | 'san' | 'loi';
let trangThai: TrangThaiPython = 'chua';
const nguoiNghe = new Set<(t: TrangThaiPython) => void>();
function doiTrangThai(t: TrangThaiPython) { trangThai = t; nguoiNghe.forEach((f) => f(t)); }
export function theoDoiPython(f: (t: TrangThaiPython) => void): () => void {
  nguoiNghe.add(f);
  f(trangThai);
  return () => { nguoiNghe.delete(f); };
}

let phien: Phien | null = null;
let henDong: ReturnType<typeof setTimeout> | null = null;
let demTin = 0;

function moPhien(goi: string[]): Phien {
  const url = trongApp() ? '' : URL.createObjectURL(new Blob([WORKER_SRC], { type: 'application/javascript' }));
  const w = url ? new Worker(url, { name: 'cl-python' }) : new Worker('/hop-cat-python.js', { name: 'cl-python', type: 'module' });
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
  const huy = () => { chet = true; w.terminate(); if (url) URL.revokeObjectURL(url); cho.forEach((f) => f(null)); cho.clear(); };
  doiTrangThai('tai');
  const san = gui({ loai: 'mo', cdn: CDN, goi }, NAP_TOI_DA_MS).then((r) => {
    if (!chet) doiTrangThai(r && !r.loiMay ? 'san' : 'loi');
    if (!r) return { loiMay: 'nạp Python (Pyodide) quá lâu — mạng chậm? thử lại' };
    if (r.loiMay) return { loiMay: `không nạp được Python: ${String(r.loiMay)}` };
    return {};
  });
  return { gui, huy, san, goi };
}

export function layPhien(goi: string[] = []): Phien {
  if (henDong) { clearTimeout(henDong); henDong = null; }
  if (phien && goi.some((g) => !phien!.goi.includes(g))) boPhien();
  if (!phien) phien = moPhien(goi);
  henDong = setTimeout(boPhien, DONG_SAU_MS);
  return phien;
}

export function boPhien() {
  phien?.huy();
  phien = null;
  if (trangThai !== 'loi') doiTrangThai('chua');
}

export const trongApp = () => !!(globalThis as { __CT_HOP_CAT_WORKER__?: string }).__CT_HOP_CAT_WORKER__;

/** Mở trước Pyodide (người học vừa mở bài / chọn Python) để lần chấm đầu không phải chờ tải ~10 MB. */
export function moTruocPython(goi: string[] = []): void {
  if (typeof window === 'undefined') return;
  void layPhien(goi).san;
}

/** Nút Dừng: giết worker ngay (Python trong WASM không ngắt mềm được). Lượt đang chấm kết thúc bằng lỗi "Đã dừng". */
let lanDung = 0;
export function dungPython(): void {
  lanDung++;
  boPhien();
}
export const soLanDung = () => lanDung;
export const DA_DUNG = 'Đã dừng theo yêu cầu của bạn.';

/** Chấm bằng Python. `kiem` = kiểm mẫu (Chạy thử) hoặc bộ đủ (Nộp) — như chamJs. */
export async function chamPython(tj: TestsJson, kiem: Kiem[], files: TepMap, onTung?: (r: KetQuaKiem) => void): Promise<KetQuaKiem[]> {
  const dungLuc = lanDung;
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
    if (lanDung !== dungLuc) throw new Error(DA_DUNG);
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
        if (/nạp (được )?Python|quá 30 giây|máy chấm/.test(loi)) boPhien();
        return out;
      }
    }
    const t0 = performance.now();
    const r = await p.gui({ loai: 'chay', calls }, TRAN_PY_MS);
    if (lanDung !== dungLuc) throw new Error(DA_DUNG);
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
