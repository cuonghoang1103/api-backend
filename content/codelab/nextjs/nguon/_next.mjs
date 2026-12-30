/**
 * Next.js — BỘ DỰNG ĐỀ dùng chung (tệp "_" ⇒ bộ xuất bỏ qua). Rút gọn từ ../../api-design-practice/nguon/_api.mjs (30/12/2026).
 *
 *  - Thư mục này chỉ chứa các module BỔ SUNG cho track `nextjs` (160 đề cũ nằm trong CSDL, không có nguồn ở kho).
 *  - Bài viết hàm: lời giải là MÃ THẬT, `mongDoi` tính bằng cách chạy lời giải trong realm mới có URL/URLSearchParams như máy chấm.
 *  - `saiMau`: các lời giải SAI đúng kiểu trong "Lỗi hay gặp"; bộ dựng ném lỗi nếu một lời giải sai lọt qua hết các ca.
 */
import vm from 'node:vm';
import { doiDau } from '../../web-foundations-practice/nguon/_luoc-do.mjs';
export { doiDau };

export const KHOA = 'nextjs';
export const bi = (en, vi) => ({ en, vi });
export const tn = (en, vi, giaiThich) => ({ en, vi, ...(giaiThich ? { giaiThich } : {}) });
export const nguon = (...fns) => fns.map((f) => (typeof f === 'string' ? f.trim() : f.toString())).join('\n\n') + '\n';
export const goi = (fn, ...args) => `${fn}(${args.map((a) => JSON.stringify(a)).join(', ')})`;
const hv = (x) => (Array.isArray(x) ? bi(x[0], x[1]) : x);

function chay(ma, bieuThuc) {
  const ctx = vm.createContext({ URL, URLSearchParams });
  try {
    vm.runInContext(ma, ctx, { timeout: 2000 });
    const v = vm.runInContext(`JSON.stringify((${bieuThuc}))`, ctx, { timeout: 2000 });
    return { v: v === undefined ? { $js: 'undefined' } : JSON.parse(v) };
  } catch (e) {
    return { loi: e && e.name ? e.name : 'Error', thongDiep: String(e && e.message) };
  }
}
function bang(a, b) {
  if (a === b) return true;
  if (typeof a !== typeof b || a === null || b === null || typeof a !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) return a.length === b.length && a.every((x, i) => bang(x, b[i]));
  const ka = Object.keys(a); const kb = Object.keys(b);
  return ka.length === kb.length && ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && bang(a[k], b[k]));
}

/** spec: xem jsBai của _api.mjs; thêm `saiMau: { 'tên lỗi': 'mã sai' }` (≥ 2). */
export function jsBai(s) {
  const { ten, kho, phut, en, vi, yc, dauVao, dauRa, goiY, loi, gt, kn = [], tns = [], dau, giai, cases, saiMau, vdGt } = s;
  if (!cases.some((x) => x.an) || !cases.some((x) => !x.an)) throw new Error(`${ten}: cần cả kiểm ẩn lẫn kiểm hiện`);
  const kiem = cases.map((x, i) => {
    const r = chay(giai, x.goi);
    if (r.loi) throw new Error(`${ten}: lời giải ném ${r.loi} ở ${x.goi}: ${r.thongDiep}`);
    if (x.mong !== undefined && !bang(r.v, x.mong)) throw new Error(`${ten}: ca ${x.goi} viết tay ${JSON.stringify(x.mong)}, lời giải cho ${JSON.stringify(r.v)}`);
    return { moTa: x.moTa ? bi(x.moTa[0], x.moTa[1]) : bi(`Hidden case ${i + 1}`, `Ca ẩn ${i + 1}`), goi: x.goi, mongDoi: r.v, ...(x.an ? { an: true } : {}) };
  });
  const truot = (ma) => kiem.filter((k) => { const r = chay(ma, k.goi); return r.loi || !bang(r.v, k.mongDoi); }).length;
  if (!truot(dau)) throw new Error(`${ten}: code khởi đầu đạt mọi kiểm`);
  if (Object.keys(saiMau).length < 2) throw new Error(`${ten}: cần ≥ 2 sai mẫu`);
  for (const [t, ma] of Object.entries(saiMau)) if (!truot(ma)) throw new Error(`${ten}: sai mẫu "${t}" lọt hết các ca`);
  const dau0 = kiem.find((k) => !k.an);
  return {
    tieuDe: ten, doKho: kho, phut, dangBai: 'practice', the: ['nextjs', 'seo'], ngonNgu: 'javascript', loaiKiem: 'js',
    moTa: bi(en, vi),
    yeuCau: (yc || [['Return the value; do not print it.', 'Trả về giá trị, đừng in ra.'], ['Do not modify the arguments.', 'Không sửa các đối số.']]).map(hv),
    dauVao: hv(dauVao), dauRa: hv(dauRa),
    viDu: [{ input: dau0.goi, output: JSON.stringify(dau0.mongDoi), explanation: `${vdGt[0]}|||${vdGt[1]}` }],
    goiY: goiY.map(hv), loiHayGap: loi.map(hv),
    giaiThich: bi(`<p>${gt[0]}</p>`, `<p>${gt[1]}</p>`),
    khaiNiem: kn, thuatNgu: tns,
    tests: { loai: 'js', phienBan: 1, tepChinh: 'answer.js', tepNap: ['answer.js'], kiem },
    khoiDau: { 'answer.js': dau },
    loiGiai: { 'answer.js': giai },
  };
}
