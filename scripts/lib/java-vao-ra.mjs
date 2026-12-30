/**
 * Biến đề Java "chạy cham.mjs trên máy" thành đề MÁY CHẤM CỦA WEB chấm được (30/12/2026): kiểu nhiều tệp, đọc bàn phím, so chữ in ra.
 *
 * Nguồn ca kiểm là chính `const DE = {…}` trong cham.mjs của đề: ca mẫu, ca ẩn, luật mã nguồn. Output mong đợi trong đó do lời giải mẫu in ra
 * lúc dựng đề, và scripts/kiem-java-vao-ra.mjs chạy lại lời giải mẫu hai lần cùng mã khởi đầu để xác nhận. Hàm `ganJavaVaoRa` THUẦN và chạy lại
 * nhiều lần vẫn ra một kết quả; codelab-xuat-de.mjs gọi nó nên dựng lại đề không làm mất phần chấm máy.
 */
import fs from 'node:fs';
import path from 'node:path';
import { LAB211_TEN } from '../../may-cham/luat.mjs';

/** Đề của bộ này vẫn tự chạy trên máy, kèm lý do: content/codelab/<bộ>/_thu-cong.json, {"id trong cham.mjs": "lý do"}. Có tệp này (kể cả `{}`)
 *  nghĩa là bộ đã được kiem-java-vao-ra.mjs xác nhận, codelab-xuat-de.mjs mới tự gắn phần chấm máy. Chưa có tệp ⇒ null. */
export function docThuCong(thuMuc) { const p = path.join(thuMuc, '_thu-cong.json'); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null; }
/** Đề Java dựng theo khuôn cham.mjs (tự chạy bằng javac + java), đã gắn máy chấm hay chưa. */
export const laDeCham = (ex) => ex.testsJson?.chayTaiMay?.runner === 'javac+java' && ['manual', 'java'].includes(ex.testsJson.loai);

/** Lấy `DE` trong cham.mjs của đề, ca ẩn đã giải mã. Không phải đề kiểu này ⇒ null. */
export function docDe(ex) {
  const ma = ex.starterCodeJson?.find((x) => x.name === 'cham.mjs')?.code; if (!ma) return null;
  const dau = ma.indexOf('const DE = {'); const cuoi = ma.indexOf('\n};', dau); if (dau < 0 || cuoi < 0) return null;
  const de = JSON.parse(ma.slice(dau + 11, cuoi + 2)); return { ...de, cases: de.cases.map((c) => (c.h ? { ...JSON.parse(Buffer.from(c.h, 'base64').toString('utf8')), an: true } : c)) };
}
/** Máy chấm của web làm được đề này không: một phiên, không captcha, không in ngày hôm nay, chỉ tệp .java. */
export function chamMayDuoc(de, ex, thuCong = {}) {
  return !!de && !thuCong[de.id] && de.src === 'src' && !de.loose && !de.captcha && !de.homNay && !de.jvm && de.cases.every((c) => !c.sessions && !c.args && !c.argsJava && !c.files)
    && ex.starterCodeJson.every((t) => !t.name.startsWith('src/') || t.name.endsWith('.java')) && de.cases.some((c) => !c.an);
}

const SUA_CHU = [
  ['Website KHÔNG chấm bài này. Bấm <b>Tải .zip</b>', 'Bấm <b>Nộp</b> để máy chấm, hoặc tải về làm trên máy. Muốn làm trên máy: bấm <b>Tải .zip</b>'],
  ['The website does NOT grade this exercise. Press <b>Tải .zip</b>', 'Press <b>Submit</b> to have it graded here, or download it and work on your own machine. To work on your machine: press <b>Tải .zip</b>'],
  ['quay lại đây bấm <b>Tự đánh dấu đã giải</b>.', 'dán code vào khung code rồi bấm <b>Nộp</b> để được tính là đã giải.'],
  ['come back and press <b>Tự đánh dấu đã giải</b> (self-mark as solved).', 'paste your code into the editor here and press <b>Submit</b> so the exercise counts as solved.'],
  ['<h4>Chạy máy chấm trên máy bạn</h4>', '<h4>Nộp trên web, hoặc chạy trên máy bạn</h4>'], ['<h4>Run the grader on your machine</h4>', '<h4>Submit here, or run it on your machine</h4>'],
];
const SUA_CHAM = [
  ['The website does NOT grade this exercise:\n// when this script prints ALL CHECKS PASSED, go back to the exercise page and press "Tự đánh dấu đã giải".', 'The website grades this exercise too:\n// when this script prints ALL CHECKS PASSED, paste your code on the exercise page and press Submit (Nộp).'],
  ['Go back to the exercise page and press "Tự đánh dấu đã giải" (Self-mark as solved).', 'Now paste your code on the exercise page and press Submit (Nộp) so it counts as solved.'],
];
const doi = (s, ds) => ds.reduce((t, [cu, moi]) => t.split(cu).join(moi), s);

/** Thêm bộ kiểm chấm máy vào một đề đã xuất. Đề không thuộc diện này trả về y nguyên. */
export function ganJavaVaoRa(ex, thuCong = {}) {
  if (!laDeCham(ex)) return ex;
  const de = docDe(ex); if (!chamMayDuoc(de, ex, thuCong)) return ex;
  const ca = [...de.cases.filter((c) => !c.an), ...de.cases.filter((c) => c.an)].map((c) => ({ kiem: 'chay', moTa: c.name, ...(c.an ? { an: true } : {}), nhap: c.input ?? '', mongDoi: c.expected, ...(c.filesRef ? { tep: c.filesRef } : {}) }));
  const luat = [...de.rules.map(({ en, vi, id: _id, ...r }) => ({ kiem: 'luat', moTa: `${en}|||${vi}`, luat: r })), ...(de.lab211 ? LAB211_TEN.map((l) => ({ kiem: 'luat', moTa: `${l.en}|||${l.vi}`, luat: { lab211: l.id } })) : [])];
  const suaTep = (ds) => ds?.map((t) => (t.name === 'cham.mjs' ? { ...t, code: doi(t.code, SUA_CHAM) } : t));
  return {
    ...ex, problemHtml: doi(ex.problemHtml, SUA_CHU), problemHtmlVi: ex.problemHtmlVi ? doi(ex.problemHtmlVi, SUA_CHU) : ex.problemHtmlVi, starterCodeJson: suaTep(ex.starterCodeJson), solutionCodeJson: suaTep(ex.solutionCodeJson), gradeKind: 'java',
    testsJson: { loai: 'java', chayTaiMay: ex.testsJson.chayTaiMay, javaVao: { main: de.main, ...(de.release ? { release: de.release } : {}), ...(de.shared && Object.keys(de.shared).length ? { chung: de.shared } : {}) }, kiem: [...ca, ...luat] },
  };
}
