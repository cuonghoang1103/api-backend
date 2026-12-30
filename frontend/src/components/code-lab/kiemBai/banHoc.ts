/**
 * CUONGMINI HỌC CÙNG ở trang làm bài (30/12/2026): lời chào theo dạng bài, và một câu chỉ chỗ khi bài chưa đúng. Hàm thuần.
 * Câu chỉ chỗ là dòng `keo` của gan/tinhHuong.ts, hiện dưới câu nói của robot. Mỗi lần MỘT bước, không nhắc kết quả đúng, không viết hộ mã.
 */
import type { CodeExercise } from '@/types/code-lab';
import type { TrangThaiCham } from '../TestPanel';
import { dm, soKetQua, type KieuLech } from './soKetQua';

export type HaiTieng = readonly [vi: string, en: string];
export const DANG_BAI = ['docMa', 'vietHam', 'suaLoi', 'vietTest', 'duLieu', 'giaoDien', 'duAn', 'phongVan', 'chayTaiMay', 'inRa'] as const;
export type DangBai = (typeof DANG_BAI)[number];

export function dangBai(ex: Pick<CodeExercise, 'title' | 'tags' | 'kind' | 'language'>, loai: string | null): DangBai {
  const nhan = (ex.tags ?? []).join(' ').toLowerCase(); const ten = ex.title.toLowerCase();
  if (loai === 'choice' || loai === 'order' || loai === 'table') return 'docMa'; if (loai === 'mutation') return 'vietTest'; if (/\b(?:debug|debugging|bug|bugfix|bug-fix|sua-loi|fix)\b/.test(nhan) || /\b(?:debug|bug|fix)\b|sửa lỗi/.test(ten)) return 'suaLoi';
  if (ex.kind === 'project' || ex.kind === 'pe' || ex.kind === 'deep-lab') return 'duAn'; if (/\b(?:interview|phong-van|leetcode)\b/.test(nhan)) return 'phongVan'; if (loai?.startsWith('sql') || (!loai && ex.language === 'sql')) return 'duLieu'; if (loai === 'dom' || loai === 'react') return 'giaoDien';
  return !loai || loai === 'manual' ? 'chayTaiMay' : loai === 'java' ? 'inRa' : 'vietHam';
}
const CHAO: Record<DangBai, HaiTieng> = {
  docMa: dm('Bài đọc mã. Bạn chạy thử trong đầu trước, rồi hãy chọn.', 'A reading problem. Run it in your head first, then choose.'),
  vietHam: dm('Bài viết hàm. Đọc ví dụ đầu tiên, rồi nói thành lời hàm phải làm gì.', 'Write a function. Read the first example, then say out loud what it must do.'),
  suaLoi: dm('Bài sửa lỗi. Chạy thử cho nó hỏng đã, rồi đọc dòng báo lỗi đầu tiên.', 'A bug hunt. Make it fail first, then read the first error line.'),
  vietTest: dm('Hôm nay bạn viết test. Nghĩ xem lỗi nào dễ lọt qua nhất.', 'You write the tests today. Which bug would slip through most easily?'),
  duLieu: dm('Bài dữ liệu. Nhìn bảng mẫu trước, rồi mới viết câu truy vấn.', 'A data problem. Look at the sample tables before you write the query.'),
  giaoDien: dm('Bài giao diện. Làm khung trước, đẹp tính sau.', 'A page to build. Structure first, looks later.'),
  duAn: dm('Bài lớn đây. Mình cắt nhỏ ra, làm xong một chức năng rồi chạy thử.', 'A big one. Cut it up, finish one feature, then run it.'),
  phongVan: dm('Dạng hay gặp khi phỏng vấn. Nói cách làm trước khi gõ nhé.', 'An interview favourite. Say your approach before you type.'),
  inRa: dm('Bài đọc bàn phím, in ra màn hình. Xem kỹ ca mẫu, máy chấm so từng dòng bạn in.', 'It reads the keyboard and prints. Study the sample: the grader compares every line you print.'),
  chayTaiMay: dm('Bài này chạy trên máy bạn. Xong thì dán kết quả vào, mình so cùng.', 'This one runs on your machine. Paste the output here and we compare it.'),
};
export const loiChao = (d: DangBai): HaiTieng => CHAO[d];

const BUOC: Record<KieuLech, HaiTieng> = {
  khoangTrang: dm('chỉ lệch khoảng trắng. Đếm lại dấu cách trong giá trị bạn trả về.', 'differs only in spacing. Count the spaces in what you return.'), hoaThuong: dm('chỉ lệch chữ hoa, chữ thường. So lại từng chữ cái.', 'differs only in upper and lower case. Compare it letter by letter.'),
  dauViet: dm('lệch dấu tiếng Việt. Xem lại chuỗi trong mã.', 'differs in Vietnamese accents. Check the string in your code.'), dauCau: dm('chỉ lệch dấu câu hoặc dấu ngoặc. Xem lại kiểu dữ liệu bạn trả về.', 'differs only in punctuation or brackets. Check the type you return.'),
  so: dm('đúng dạng, lệch số. Tính tay lại đúng kiểm này một lần.', 'has the right shape but a wrong number. Work this one out by hand.'), thieuDong: dm('in thiếu dòng. Tìm lệnh in chưa được chạy tới.', 'is missing a line. Find the print that is never reached.'), thuaDong: dm('in thừa dòng. Tìm lệnh in thử còn sót.', 'prints an extra line. Look for a leftover debug print.'),
  noiDung: dm('ra kết quả khác. Lấy đúng đầu vào đó, đi từng dòng mã xem chỗ nào rẽ sai.', 'gives a different result. Take that input and walk through your code line by line.'),
};
const dongLoi = (s: string): number | null => { const m = /(?:\.\w+:|\bline |\bdòng |\()(\d+)/i.exec(s); return m ? Number(m[1]) : null; };

/** Câu chỉ chỗ sau một lần chấm. null = đạt hết, hoặc không có gì để chỉ. */
export function keoCham(st: Pick<TrangThaiCham, 'ketQua' | 'bienDich' | 'loiNap'>, /** bài in ra màn hình, không phải hàm trả về */ inRa = false): HaiTieng | null {
  const loi = st.bienDich || st.loiNap; if (loi) { const d = dongLoi(loi); return d ? dm(`Máy dừng ở dòng ${d}. Đọc dòng đó và dòng ngay trên nó.`, `It stopped at line ${d}. Read that line and the one just above it.`) : dm('Mã chưa chạy được. Đọc dòng báo lỗi đầu tiên, sửa đúng chỗ đó thôi.', 'Your code did not run. Read the first error line and fix only that.'); }
  const truot = (st.ketQua ?? []).filter((k) => !k.dat && !k.boQua); if (!truot.length) return null; const k = truot.find((x) => !x.an); if (!k) return dm('Kiểm mẫu đạt hết, còn kiểm ẩn. Thử giá trị rỗng, số 0 và giá trị ở biên.', 'Samples pass, hidden tests do not. Try empty values, zero and the edges.');
  const so = k.i + 1; const thay = (k.thay ?? '').trim(); const dau: HaiTieng = dm(`Kiểm ${so}`, `Test ${so}`);
  const ten = /^(?:\w+\.)*([A-Z]\w*(?:Error|Exception))\b/.exec(thay)?.[1] ?? (k.loi ? /\b([A-Z]\w{0,60}(?:Error|Exception))\b/.exec(k.loi)?.[1] : undefined); if (ten) return dm(`${dau[0]} báo ${ten}. Tìm dòng gây ra nó, rồi in thử giá trị ngay trước dòng đó.`, `${dau[1]} raised ${ten}. Find the line, then print the value just before it.`);
  if (/^(Quá giờ|In ra quá nhiều)/.test(k.loi ?? '')) return dm(`${dau[0]} chạy mãi không dừng. Xem điều kiện thoát của vòng lặp, và lúc hết dữ liệu nhập.`, `${dau[1]} never stops. Check how your loop ends, and what happens when the input runs out.`);
  if (/^Tại: /.test(k.loi ?? '')) return dm(`${dau[0]} là luật của đề, mã đang phạm. Đọc tên luật rồi sửa đúng chỗ được chỉ.`, `${dau[1]} is a rule of this problem and your code breaks it. Read the rule and fix the spot it points at.`);
  if (inRa && k.mong && !thay) return dm(`${dau[0]} chưa in ra gì. Xem main đã chạy tới lệnh in chưa.`, `${dau[1]} printed nothing. Check that main reaches your print.`);
  if (!k.mong && !thay) return dm(`${dau[0]} chưa đạt. Đọc lại mô tả của kiểm đó, rồi tự làm bằng tay đúng việc nó kể.`, `${dau[1]} did not pass. Read its description again and do exactly that by hand.`);
  if (/^(?:undefined|null|none)?$/i.test(thay)) return dm(`${dau[0]} chưa nhận được gì. Xem mọi nhánh đã có return chưa.`, `${dau[1]} got nothing back. Check that every branch has a return.`);
  const l = k.mong ? soKetQua(k.mong, thay).lech : null; const [vi, en] = BUOC[l?.kieu ?? 'noiDung']; return dm(`${dau[0]} ${vi}`, `${dau[1]} ${en}`);
}
