/**
 * python-practice — bộ dựng gọn (23/12/2026). Tệp "_" ⇒ bộ xuất bỏ qua. Máy chấm: loại `py` (Pyodide), xem cham/pyHarness.mjs.
 *   ham   viết hàm / lớp trong solution.py · ca: [[lời gọi, [mô tả en, vi] | null, { truoc, nem, chua, inRa, mong, tepThem }?]…], `an` ca cuối là ca ẩn
 *   ct    viết cả chương trình · ca: [[{ nhap, doiSo, tepThem, ghi, maThoat, loiChua, boQuaRa }, [mô tả]]…]
 *   doan  đoán REPL hiện gì (điền bảng) · đáp án do Python thật tính lúc xuất đề
 *   sai / dung: [[tên, mã hoặc { tệp: mã }]…] — bài sai mẫu phải trượt, bài đúng viết kiểu khác phải đạt
 * Kết quả mong đợi luôn lấy từ lời giải; ghi thêm `mong` ở vài ca để có phép kiểm độc lập.
 */
import { md, esc } from '../../../courses/python/_chung.mjs';
import { chayRepl } from '../../../../scripts/codelab-py-node.mjs';

const hai = (t) => (Array.isArray(t) ? { en: md(t[0]), vi: md(t[1]) } : { en: md(t), vi: md(t) });
const doanVan = (t) => t.split('\n').map((d) => (d.startsWith('<') ? d : `<p>${md(d)}</p>`)).join('\n');
const goi = (m) => (typeof m === 'string' ? { 'solution.py': m } : m);
const cl = (m) => Object.fromEntries(Object.entries(goi(m)).map(([k, v]) => [k, v.replace(/^\n/, '')]));
const DIEM_PHAI = (x) => x.split('|').map((y) => y.split(':')[1]).join(' / ');

function khung(s) {
  if (s.goiY.length < 2 || s.loi.length < 2) throw new Error(`${s.ten[0]}: cần ≥ 2 gợi ý và ≥ 2 lỗi hay gặp`);
  return {
    tieuDe: { en: s.ten[0], vi: s.ten[1] }, doKho: s.kho, phut: s.phut, khaiNiem: s.kn ?? [], the: ['python'],
    moTa: { en: doanVan(s.mo[0]), vi: doanVan(s.mo[1]) },
    goiY: s.goiY.map(hai), loiHayGap: s.loi.map(hai), giaiThich: { en: doanVan(s.gt[0]), vi: doanVan(s.gt[1]) },
    thuatNgu: (s.tu ?? []).map(([en, vi]) => ({ en, vi })),
  };
}
function code(s, kiem) {
  const ma = s.ma ? [{ moTa: { en: `Source: ${[...(s.ma.phai ?? []).map((x) => `uses ${DIEM_PHAI(x)}`), ...(s.ma.cam ?? []).map((x) => `no ${DIEM_PHAI(x)}`)].join(', ')}`, vi: `Mã nguồn: ${[...(s.ma.phai ?? []).map((x) => `có dùng ${DIEM_PHAI(x)}`), ...(s.ma.cam ?? []).map((x) => `không dùng ${DIEM_PHAI(x)}`)].join(', ')}` }, kiem: 'ma', ...s.ma }] : [];
  return {
    ...khung(s), ngonNgu: 'python', dangBai: s.dang ?? 'practice', yeuCau: s.yeu.map(hai), viDu: s.viDu ?? [],
    khoiDau: cl(s.dau), loiGiai: cl(s.giai),
    tests: { loai: 'py', phienBan: 1, tepChinh: s.tepChinh ?? Object.keys(goi(s.giai))[0], ...(s.can ? { goi: s.can } : {}), ...(s.tepDe ? { tepDe: s.tepDe } : {}), kiem: [...kiem, ...ma] },
    py: { sai: (s.sai ?? []).map(([ten, m]) => ({ ten, tep: cl(m) })), dung: (s.dung ?? []).map(([ten, m]) => ({ ten, tep: cl(m) })) },
  };
}
const an = (s, i) => (i >= s.ca.length - (s.an ?? 0) ? { an: true } : {});
export const ham = (s) => code(s, s.ca.map(([g, moTa, { mong, ...them } = {}], i) => ({ kiem: 'goi', moTa: moTa ? { en: moTa[0], vi: moTa[1] } : g, goi: g, ...them, ...(mong !== undefined ? { mongDoi: mong } : {}), ...an(s, i) })));
export const ct = (s) => code({ tepChinh: 'main.py', ...s, giai: typeof s.giai === 'string' ? { 'main.py': s.giai } : s.giai, dau: typeof s.dau === 'string' ? { 'main.py': s.dau } : s.dau, sai: (s.sai ?? []).map(([t, m]) => [t, typeof m === 'string' ? { 'main.py': m } : m]), dung: (s.dung ?? []).map(([t, m]) => [t, typeof m === 'string' ? { 'main.py': m } : m]) },
  s.ca.map(([k, moTa], i) => { const { mong, ...them } = k; return { kiem: 'chay', moTa: { en: moTa[0], vi: moTa[1] }, ...them, ...(mong !== undefined ? { mongDoi: mong } : {}), ...an(s, i) }; }));

/** Viết đáp án mấy kiểu đều được: nháy đơn hay kép, có hay không dấu cách sau dấu phẩy. */
const dang = (r) => [...new Set([r, r.replace(/'/g, '"'), r.replace(/, /g, ','), r.replace(/'/g, '"').replace(/, /g, ',')])];
/** cau: [[biểu thức, [giải thích en, vi]]…] chạy lần lượt trong cùng một phiên */
export function doan(s) {
  const dau = (s.chuanBi ?? '').replace(/^\n/, '');
  const ra = chayRepl(dau, s.cau.map(([c]) => c));
  s.cau.forEach(([c, , mong], i) => { if (mong !== undefined && mong !== ra[i]) throw new Error(`${s.ten[0]}: ${c} ra ${ra[i]}, tác giả ghi ${mong}`); if (/\n/.test(ra[i]) || !ra[i]) throw new Error(`${s.ten[0]}: ${c} in ra ${JSON.stringify(ra[i])} — câu đoán phải ra đúng một dòng`); });
  const gt = (n) => `<ol>${s.cau.map(([c, g], i) => `<li><code>${esc(c)}</code> → <code>${esc(ra[i])}</code>: ${md(g[n])}</li>`).join('')}</ol>`;
  const ghi = ['Type exactly what the Python prompt shows for each line. If the line fails, type only the name of the error, for example `ValueError`. The lines run one after the other in the same session.', 'Gõ đúng thứ mà dấu nhắc Python hiện ra cho từng dòng. Dòng nào lỗi thì chỉ gõ tên lỗi, ví dụ `ValueError`. Các dòng chạy lần lượt trong cùng một phiên.'];
  const pre = dau ? `<pre><code class="language-python">${esc(dau.trimEnd())}</code></pre>` : '';
  const dem = s.cau.length;
  return {
    ...khung({ ...s, gt: ['', ''] }), giaiThich: { en: gt(0), vi: gt(1) }, ngonNgu: 'text', dangBai: 'practice',
    moTa: { en: `${doanVan(s.mo[0])}\n${pre}\n<p>${md(ghi[0])}</p>`, vi: `${doanVan(s.mo[1])}\n${pre}\n<p>${md(ghi[1])}</p>` },
    yeuCau: [hai([`Fill all ${dem} cells in the panel on the right, first in your head, then press Submit.`, `Điền đủ ${dem} ô ở khung bên phải, nghĩ trong đầu trước rồi mới bấm Nộp.`]), hai(['Texts carry their quotes, as in the real prompt: `\'ab\'`.', 'Chuỗi có kèm dấu nháy như dấu nhắc thật: `\'ab\'`.'])],
    viDu: [{ input: '1 + 1', output: '2', explanation: { en: 'The prompt shows the value of the expression.', vi: 'Dấu nhắc hiện giá trị của biểu thức.' } }],
    khoiDau: { 'answers.md': `# ${s.ten[0]}\n\nAnswer in the panel on the right.\n` },
    loiGiai: { 'answers.md': `# ${s.ten[0]}: answers\n\n${s.cau.map(([c], i) => `${i + 1}. ${c}  ->  ${ra[i]}`).join('\n')}\n\n(Python ran every line; the explanations are below.)\n` },
    tests: { loai: 'table', bang: [{ ma: 'b1', de: `${pre}`, cot: [{ ma: 'g', ten: '>>>' }, { ma: 'r', ten: 'Python', phanBietHoa: true }], hang: s.cau.map(([c], i) => ({ ma: `d${i + 1}`, o: { g: c } })), dapAn: Object.fromEntries(ra.map((r, i) => [`d${i + 1}.r`, dang(r)])), giaiThich: `<div>${gt(0)}<p><i>VI</i></p>${gt(1)}</div>` }] },
  };
}
export const modun = (slug, ten, de) => ({ slug, ten, khoa: 'python', baiHoc: slug, de });

/** Bài VIẾT TEST: chạy pytest trên tệp test của người học, `tepThem` thay module bằng bản đúng / bản hỏng. 0 = xanh hết, 1 = có test đỏ. */
export const chayPytest = (...tep) => `int(__import__("pytest").main(["-q", "-p", "no:cacheprovider", ${tep.map((t) => JSON.stringify(t)).join(', ')}]))`;
