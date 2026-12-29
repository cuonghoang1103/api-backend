/**
 * HỎI ĐÁP: tệp soạn (content/ctlanguage/hoi-dap/<tiếng>/<số>-<chủ đề>.json) ⇒ dòng `lang_qna_items`. Phần thuần, không đụng CSDL.
 *
 * Không thêm cột. `answer` = câu ngắn, dòng trống, câu đầy đủ: chỉ có tiếng đang học, vì trang đọc to cột này và app iOS chỉ hiện
 * `question` với `answer`. `meaning_vi` = nghĩa của câu hỏi, câu ngắn, câu đầy đủ, rồi "Mẹo: …", cách nhau một dòng trống.
 * Nơi tách ra: frontend/src/lib/hoiDap.ts (`moHoiDap`).
 *
 * Bảng không có chỗ đóng dấu "bản này do script ghi", nên `_goc.json` giữ băm của MỌI bản từng phát hành theo từng câu hỏi. Dòng trong
 * CSDL không khớp băm nào là đã có người sửa, không đè. Sửa nội dung xong thì chạy `node scripts/ctlanguage/bam-hoi-dap.mjs`.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bam } from './baiDocGoi.mjs';

export const THU_MUC_HOI_DAP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../content/ctlanguage/hoi-dap');

/** Mọi câu của một tiếng, đúng thứ tự tệp: app iOS chỉ tải 60 câu đầu nên câu cần gấp nằm ở tệp đánh số nhỏ. Tiếng chưa có thư mục ⇒ rỗng. */
export function docKhoHoiDap(nn, goc = THU_MUC_HOI_DAP) {
  const thuMuc = path.join(goc, nn);
  if (!existsSync(thuMuc)) return [];
  return readdirSync(thuMuc).filter((f) => f.endsWith('.json')).sort()
    .flatMap((f) => JSON.parse(readFileSync(path.join(thuMuc, f), 'utf8')).cau.map((c) => ({ ...c, tua: c.hoi })));
}
export const docBanGocHoiDap = (goc = THU_MUC_HOI_DAP) => JSON.parse(readFileSync(path.join(goc, '_goc.json'), 'utf8'));

export const goiHoiDap = (c) => ({
  level: c.cap,
  question: c.hoi,
  answer: `${c.ngan}\n\n${c.day}`,
  meaningVi: [c.nghiaHoi, c.nghiaNgan, c.nghiaDay, `Mẹo: ${c.meo}`].join('\n\n'),
});

const COT = ['level', 'answer', 'meaningVi'];
export const bamHoiDap = (d) => [bam(COT.map((k) => d[k] ?? null))];

/** @param {string[]|undefined} daPhatHanh băm các bản từng phát hành của câu này */
export function quyetDinhHoiDap(dong, moi, daPhatHanh, ep = false) {
  if (!dong) return { viec: 'them', data: moi };
  const [nay] = bamHoiDap(dong);
  if (nay === bamHoiDap(moi)[0]) return { viec: 'giong', data: {} };
  if (!ep && !daPhatHanh?.includes(nay)) return { viec: 'boQua', data: {}, giuBai: true };
  return { viec: 'sua', data: Object.fromEntries(COT.filter((k) => (dong[k] ?? null) !== moi[k]).map((k) => [k, moi[k]])) };
}
