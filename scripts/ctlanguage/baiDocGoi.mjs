/**
 * BÀI ĐỌC ba tiếng: đóng gói tệp soạn (content/ctlanguage/bai-doc/<en|ja|zh>/<id>.json) thành dòng `lang_reading_articles`.
 * Phần thuần, không đụng CSDL; dùng chung cho nap-bai-doc.mjs, my-language-en-seed.mjs và kiểm thử.
 *
 * Không thêm cột: tựa Việt, giới thiệu, câu kèm cách đọc, bảng từ nằm trong thuộc tính của một thẻ rỗng đầu `content`
 * (`<div data-bai-doc="…" data-dau="…"></div>`), phía sau vẫn là các <p> chữ trơn như bài cũ. Nơi đọc: frontend/src/lib/baiDoc.ts (`moBai`).
 * `data-dau` = "<băm bài>.<băm câu hỏi>" của đúng bản script đã ghi, để lần sau biết có ai sửa tay chưa.
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const THU_MUC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../content/ctlanguage/bai-doc');
export const CAC_TIENG = ['en', 'zh', 'ja'];
const THU_TU_CAP = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'HSK1', 'HSK2', 'HSK3', 'HSK4', 'HSK5', 'HSK6', 'N5', 'N4', 'N3', 'N2', 'N1'];

export const boDoc = (s) => s.replace(/\{([^|{}]+)\|[^|{}]+\}/g, '$1');
const thoat = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Postgres jsonb đảo thứ tự khoá, nên xếp khoá trước khi băm. */
const chuan = (x) => (Array.isArray(x) ? x.map(chuan) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, chuan(x[k])])) : x ?? null);
export const bam = (x) => createHash('sha256').update(JSON.stringify(chuan(x))).digest('hex').slice(0, 16);
const boDau = (html) => (typeof html === 'string' ? html.replace(/ data-dau="[^"]*"/, '') : html);
/** [băm bài, băm câu hỏi] của một dòng, bỏ qua chính dấu đã đóng. */
export const bamDong = (d) => [bam([d.level ?? null, boDau(d.content ?? null), d.translation ?? null]), bam(d.questions ?? null)];
export const dauCua = (html) => /<div data-bai-doc="[^"]*" data-dau="([0-9a-f]+)\.([0-9a-f]+)">/.exec(typeof html === 'string' ? html : '')?.slice(1, 3) ?? null;

export const theoCap = (a, b) => THU_TU_CAP.indexOf(a.cap) - THU_TU_CAP.indexOf(b.cap) || (a.id < b.id ? -1 : 1);
export function docKho(nn, goc = THU_MUC) {
  return readdirSync(path.join(goc, nn)).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(path.join(goc, nn, f), 'utf8')))
    .sort(theoCap);
}
export const docBanGoc = (goc = THU_MUC) => JSON.parse(readFileSync(path.join(goc, '_goc.json'), 'utf8'));

/** Tệp soạn ⇒ các cột của dòng. */
export function goiBai(b) {
  const noi = b.nn === 'en' ? ' ' : '';
  const goi = { v: 1, tuaViet: b.tuaViet, gioiThieu: b.gioiThieu, doan: b.doan, tuVung: b.tuVung };
  // Dấu | viết bằng thực thể: cột `content` không chứa chuỗi ngoặc cách đọc nào, kể cả trong thuộc tính. `moBai` tự gỡ.
  const thuocTinh = thoat(JSON.stringify(goi)).replaceAll('|', '&#124;');
  const than = b.doan.map((d) => `<p>${thoat(d.map((c) => boDoc(c.t)).join(noi))}</p>`).join('');
  const dong = {
    level: b.cap, title: b.tua, type: 'TEXT',
    content: `<div data-bai-doc="${thuocTinh}"></div>${than}`,
    translation: b.doan.map((d) => `<p>${thoat(d.map((c) => c.v).join(' '))}</p>`).join(''),
    questions: b.cauHoi,
  };
  const dau = bamDong(dong).join('.');
  return { ...dong, content: dong.content.replace('"></div>', `" data-dau="${dau}"></div>`) };
}

/**
 * Dòng đang có trong CSDL + bản mới ⇒ việc cần làm. Bài và câu hỏi xét riêng: AI của trang hay người quản trị thêm câu hỏi thì
 * giữ câu hỏi đó, phần bài vẫn được cập nhật. Phần nào không còn đúng bản gốc hay bản script từng ghi là đã có người sửa ⇒ không đè.
 */
export function quyetDinh(dong, moi, banGoc, ep = false) {
  if (!dong) return { viec: 'them', data: moi };
  const nay = bamDong(dong), dich = bamDong(moi), dau = dauCua(dong.content);
  const xet = (i) => (nay[i] === dich[i] ? 'giong' : ep || nay[i] === dau?.[i] || nay[i] === banGoc?.[i] ? 'ghi' : 'suaTay');
  const bai = xet(0), hoi = xet(1);
  const data = {};
  if (bai === 'ghi') Object.assign(data, { level: moi.level, content: moi.content, translation: moi.translation });
  if (hoi === 'ghi') {
    data.questions = moi.questions;
    // Bài đứng yên mà câu hỏi đổi: đóng lại nửa dấu của câu hỏi, giữ nguyên nửa dấu của bài.
    if (bai !== 'ghi' && dau) data.content = dong.content.replace(/ data-dau="[^"]*"/, ` data-dau="${dau[0]}.${dich[1]}"`);
  }
  return { viec: Object.keys(data).length ? 'sua' : bai === 'suaTay' || hoi === 'suaTay' ? 'boQua' : 'giong', data, giuBai: bai === 'suaTay', giuHoi: hoi === 'suaTay' };
}

/** my-language-en-seed chạy ở mọi lần deploy: bài đã có trong CSDL mà kho này soạn lại rồi thì seed cũ không được ghi đè lên. */
export const seedDuocGhi = (tua, daCo, soanLai) => !(daCo && soanLai.has(tua));
