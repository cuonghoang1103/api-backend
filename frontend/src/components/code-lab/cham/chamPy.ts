/**
 * Máy chấm loại `py`: bài PYTHON THUẦN (23/12/2026, khoá /courses/python). Lược đồ kiểm: pyHarness.mjs.
 * Dùng chung Web Worker Pyodide với chamPython.ts (đề đa ngôn ngữ): một lần tải, một chỗ giữ trần giờ. Mỗi kiểm là một lượt
 * gửi riêng ⇒ `while True` ở một kiểm chỉ giết kiểm đó, worker mở lại cho kiểm sau.
 * `tests.goi: ['pydantic']` ⇒ nạp gói có sẵn của Pyodide khi mở worker, TRƯỚC khi worker bị khoá mạng.
 */
import { boPhien, DA_DUNG, layPhien, soLanDung, TRAN_PY_MS } from './chamPython';
import { HARNESS_PY, tepChinhPy } from './pyHarness.mjs';
import type { Kiem, KetQuaKiem, TepMap, TestsJson } from './kieu';

interface KqPy { dat: boolean; thay?: string; ghiChu?: string; ms?: number; nap?: 1 }

export async function chamPy(tj: TestsJson, kiem: Kiem[], files: TepMap, onTung?: (r: KetQuaKiem) => void): Promise<KetQuaKiem[]> {
  const dungLuc = soLanDung();
  const chinh = tepChinhPy(tj);
  if (!files[chinh]?.trim()) throw new Error(`Thiếu code Python (tệp ${chinh}).`);
  const goi = Array.isArray(tj.goi) ? tj.goi.map(String) : [];
  const tepDe = (tj.tepDe ?? {}) as Record<string, string>;
  const out: KetQuaKiem[] = [];
  const ket = (k: Kiem, idx: number, r: Omit<KetQuaKiem, 'i'>) => {
    const kq: KetQuaKiem = { ...r, i: typeof k.i === 'number' ? k.i : idx, an: !!k.an, nhom: (k.nhom as string) ?? null, moTa: k.moTa };
    out.push(kq);
    onTung?.(kq);
  };

  let p = layPhien(goi);
  let san = false;
  let soTle = 0;
  for (const [idx, k] of kiem.entries()) {
    if (soTle >= 3) { ket(k, idx, { dat: false, thay: 'không chạy: đã quá giờ ở 3 kiểm trước' }); continue; }
    if (!san) {
      const s = await p.san;
      if (soLanDung() !== dungLuc) throw new Error(DA_DUNG);
      const loi = s.loiMay ?? (await p.gui({ loai: 'nap-py', harness: HARNESS_PY }, 30000).then((r) => (!r ? 'máy chấm Python không phản hồi, thử lại' : r.loiMay ? `lỗi máy chấm: ${String(r.loiMay)}` : null)));
      if (loi) {
        boPhien();
        throw new Error(loi);
      }
      san = true;
    }
    const du = JSON.stringify({ tep: files, tepDe, tepChinh: chinh, kiem: k });
    const t0 = performance.now();
    const r = await p.gui({ loai: 'chay-py', du }, TRAN_PY_MS);
    if (soLanDung() !== dungLuc) throw new Error(DA_DUNG);
    if (!r || r.loiMay) {
      const ms = Math.round(performance.now() - t0);
      boPhien();
      p = layPhien(goi);
      san = false;
      if (!r) soTle++;
      const loiMay = r ? String(r.loiMay) : '';
      ket(k, idx, !r
        ? { dat: false, thay: `quá giờ (${ms} ms): vòng lặp không dừng?`, ms }
        : { dat: false, thay: /call stack|too much recursion/i.test(loiMay) ? 'RecursionError: hàm gọi chính nó quá sâu' : `lỗi máy chấm: ${loiMay}` });
      continue;
    }
    const kq = JSON.parse(String(r.kq)) as KqPy;
    const thay = kq.dat || !kq.thay ? kq.thay : kq.ghiChu ? `${kq.thay}\n(${kq.ghiChu})` : kq.thay;
    ket(k, idx, {
      dat: kq.dat,
      ...(thay !== undefined ? { thay } : {}),
      ...(!k.an && !kq.dat && !kq.nap && typeof k.mongDoi === 'string' ? { mong: k.mongDoi } : {}),
      ...(!k.an && !kq.dat && !kq.nap && typeof k.nem === 'string' ? { mong: `báo lỗi ${k.nem}` } : {}),
      ...(typeof kq.ms === 'number' ? { ms: Math.round(kq.ms * 100) / 100 } : {}),
    });
  }
  return out;
}
