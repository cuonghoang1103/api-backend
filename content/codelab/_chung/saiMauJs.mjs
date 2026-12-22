/**
 * Bài làm SAI mẫu cho đề `js` (23/12/2026): lời giải đổi một đoạn ⇒ PHẢI trượt ≥ 1 kiểm, đúng cách máy chấm so (so sâu, realm mới).
 * soatSaiMau(de, [[tên lỗi, đoạn cũ, đoạn mới], …], dung?) — `dung` = bài làm ĐÚNG viết kiểu khác, cùng dạng (đoạn cũ null = thay cả tệp),
 * phải đạt mọi kiểm, không thì đề đang chấm oan. Ném lỗi lúc dựng đề nếu máy chấm không bắt được. Trả lại chính `de`.
 */
import vm from 'node:vm';

const chuan = (v) => {
  if (Array.isArray(v)) return v.map(chuan);
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map((k) => [k, chuan(v[k])]));
  return v;
};
export function chayKiemJs(tep, tepNap, kiem) {
  const ctx = vm.createContext({});
  try { for (const t of tepNap) vm.runInContext(tep[t], ctx, { timeout: 2000 }); } catch (e) { return kiem.filter((k) => k.goi).map(() => ({ loi: e.name })); }
  return kiem.filter((k) => k.goi).map((k) => {
    try {
      const v = vm.runInContext(`JSON.stringify((${k.goi}))`, ctx, { timeout: 2000 });
      return v === undefined ? { v: { $js: 'undefined' } } : { v: JSON.parse(v) };
    } catch (e) { return { loi: e && e.name ? e.name : 'Error' }; }
  });
}
const dat = (r, k) => (k.mongDoi && k.mongDoi.loi && Object.keys(k.mongDoi).length === 1 ? r.loi === k.mongDoi.loi : !r.loi && JSON.stringify(chuan(r.v)) === JSON.stringify(chuan(k.mongDoi)));

export function soatSaiMau(de, sai, dung = []) {
  const { tepChinh, tepNap, kiem } = de.tests;
  const co = kiem.filter((k) => k.goi);
  const ten = typeof de.tieuDe === 'string' ? de.tieuDe : de.tieuDe.en;
  const goc = chayKiemJs(de.loiGiai, tepNap, kiem);
  if (!goc.every((r, i) => dat(r, co[i]))) throw new Error(`${ten}: lời giải trượt khi soát lại`);
  for (const [nhan, cu, moi] of sai) {
    const ma = de.loiGiai[tepChinh];
    if (!ma.includes(cu)) throw new Error(`${ten}: sai mẫu "${nhan}": không thấy đoạn cần thay`);
    const r = chayKiemJs({ ...de.loiGiai, [tepChinh]: ma.replace(cu, () => moi) }, tepNap, kiem);
    if (r.every((x, i) => dat(x, co[i]))) throw new Error(`${ten}: sai mẫu "${nhan}": máy chấm KHÔNG bắt được`);
  }
  for (const [nhan, cu, moi] of dung) {
    const ma = de.loiGiai[tepChinh];
    if (cu !== null && !ma.includes(cu)) throw new Error(`${ten}: bài đúng "${nhan}": không thấy đoạn cần thay`);
    const r = chayKiemJs({ ...de.loiGiai, [tepChinh]: cu === null ? moi : ma.replace(cu, () => moi) }, tepNap, kiem);
    r.forEach((x, i) => { if (!dat(x, co[i])) throw new Error(`${ten}: bài đúng "${nhan}" bị chấm oan ở ${co[i].goi}: ${JSON.stringify(x)}`); });
  }
  if (sai.length < 2) throw new Error(`${ten}: cần ≥ 2 bài làm sai mẫu`);
  return de;
}
