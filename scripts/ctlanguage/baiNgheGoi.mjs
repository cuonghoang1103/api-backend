/**
 * BÀI NGHE ba tiếng: tệp soạn (content/ctlanguage/bai-nghe/<en|ja|zh>/<id>.json) ⇒ dòng `lang_listening_items`. Phần thuần.
 *
 * Hai kiểu bài: có tệp tiếng sẵn trên kho (`audio`, bài Anh) và hội thoại (`dong`, bài Trung/Nhật) do trang đọc từng lời bằng
 * cùng cơ chế tạo tiếng với Podcast (mỗi người một `giong`), nên không cần tạo tệp.
 * Không thêm cột: lời trơn nằm ở `transcript`/`translation` như bài cũ; tựa Việt, người nói, cách đọc, bảng từ và dấu
 * "<băm bài>.<băm câu hỏi>" nằm trong `questions[0].soan`. App iOS in nguyên chữ của `question`, `answer`, nên mọi trường cũ đều là chữ
 * trơn; câu hỏi có cách đọc nằm riêng ở khoá `doc` của câu đó. Nơi đọc: frontend/src/lib/baiNghe.ts (`moBaiNghe`).
 */
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bam, boDoc, theoCap } from './baiDocGoi.mjs';

export const THU_MUC_NGHE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../content/ctlanguage/bai-nghe');
export const docKhoNghe = (nn, goc = THU_MUC_NGHE) => readdirSync(path.join(goc, nn)).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(path.join(goc, nn, f), 'utf8'))).sort(theoCap);
export const docBanGocNghe = (goc = THU_MUC_NGHE) => JSON.parse(readFileSync(path.join(goc, '_goc.json'), 'utf8'));

export const dauNghe = (cauHoi) => (typeof cauHoi?.[0]?.soan?.dau === 'string' ? cauHoi[0].soan.dau.split('.') : null);
const datDau = (cauHoi, dau) => cauHoi.map((q, i) => (i ? q : { ...q, soan: { ...q.soan, dau } }));
const boDau = (cauHoi) => {
  if (!cauHoi?.[0]?.soan) return cauHoi ?? null;
  const { dau: _d, ...soan } = cauHoi[0].soan;
  return cauHoi.map((q, i) => (i ? q : { ...q, soan }));
};
/** Địa chỉ tệp tiếng không tính vào băm và không bao giờ bị sửa ở bài đã có. */
export const bamNghe = (d) => [bam([d.level ?? null, d.transcript ?? null, d.translation ?? null]), bam(boDau(d.questions))];

/** Câu hỏi trong tệp soạn ⇒ câu lưu: chữ trơn ở các trường cũ, bản có ngoặc cách đọc ở `doc` (chỉ khi có). */
const goiCau = ({ question, answer, options, explanation, ...con }) => ({
  question: boDoc(question), answer: boDoc(answer), options: options.map(boDoc), ...con, explanation: boDoc(explanation),
  ...([question, ...options].some((x) => boDoc(x) !== x) ? { doc: { question, options } } : {}),
});

export function goiNghe(b) {
  const ten = Object.fromEntries((b.nguoi ?? []).map((n) => [n.ma, n.ten]));
  const dong = {
    level: b.cap, title: b.tua, sourceType: 'UPLOAD', audioUrl: b.audio ?? null,
    transcript: b.dong ? b.dong.map((x) => `${boDoc(ten[x.ai])}：${boDoc(x.t)}`).join('\n') : b.transcript,
    translation: b.dong ? b.dong.map((x) => `${boDoc(ten[x.ai])}: ${x.v}`).join('\n') : b.translation,
    questions: b.cauHoi.map(goiCau).map((q, i) => (i ? q : { ...q, soan: { v: 1, tuaViet: b.tuaViet, ...(b.dong ? { gioiThieu: b.gioiThieu, nguoi: b.nguoi, dong: b.dong, tuVung: b.tuVung } : {}) } })),
  };
  return { ...dong, questions: datDau(dong.questions, bamNghe(dong).join('.')) };
}

/** Cùng luật với bài đọc: phần nào không còn đúng bản gốc hay bản script từng ghi là đã có người sửa ⇒ không đè. */
export function quyetDinhNghe(dong, moi, banGoc, ep = false) {
  if (!dong) return { viec: 'them', data: moi };
  const nay = bamNghe(dong), dich = bamNghe(moi), dau = dauNghe(dong.questions);
  const xet = (i) => (nay[i] === dich[i] ? 'giong' : ep || nay[i] === dau?.[i] || nay[i] === banGoc?.[i] ? 'ghi' : 'suaTay');
  const bai = xet(0), hoi = xet(1);
  const data = {};
  if (bai === 'ghi') Object.assign(data, { level: moi.level, transcript: moi.transcript, translation: moi.translation });
  // Dấu nằm trong câu hỏi, nên bài đổi thì đóng lại dấu. Bài do người sửa thì giữ nửa dấu cũ của bài để lượt sau vẫn nhận ra.
  if (hoi === 'ghi' || (hoi === 'giong' && bai === 'ghi')) data.questions = datDau(moi.questions, `${bai === 'suaTay' ? dau?.[0] ?? '-' : dich[0]}.${dich[1]}`);
  return { viec: Object.keys(data).length ? 'sua' : bai === 'suaTay' || hoi === 'suaTay' ? 'boQua' : 'giong', data, giuBai: bai === 'suaTay', giuHoi: hoi === 'suaTay' };
}
