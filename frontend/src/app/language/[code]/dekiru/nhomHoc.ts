/**
 * Nhóm học mỗi Bài Dekiru (29/11/2026 — người học trên iPad: "Bài 1 có ~40 mục phẳng, rối, không biết học
 * từ đâu"). Gán theo ID mục (đặc tả chung web + app iOS), không theo tên; không sửa nội dung bài nào.
 *
 * Thứ tự nhóm: Bắt đầu → Trên lớp → Từ vựng → Chữ Hán → Ngữ pháp → Hội thoại → Nghe → Đọc → Nói & viết →
 * Ôn tập → Theo sách. Trong nhóm: `hang` nhỏ học trước (bài gốc → bài phụ → luyện thêm), bằng hạng thì
 * giữ thứ tự gốc của tệp (tác giả đã xếp dễ → khó). `thuTuHoc` = 1…k liền trong nhóm.
 *
 * Mục không khớp luật nào ⇒ xếp theo LOẠI bài (kind) — vẫn có nhóm, không rơi khỏi danh sách.
 * Sửa luật ở đây là đổi cả mục lục web lẫn index.json của app (npm run sach-hoc:xuat).
 */
import type { Kind, Lesson } from '@/components/sach-hoc/types';
import type { GanNhomHoc, NhomHocDef } from '@/components/sach-hoc/nhomHoc';

export const NHOM_HOC_DEKIRU: NhomHocDef[] = [
  { id: 'bat-dau', ten: 'Bắt đầu', bieuTuong: '🚀', thuTu: 1, moTa: 'Đọc trước: bài này có gì, học theo lộ trình nào.' },
  { id: 'tren-lop', ten: 'Trên lớp', bieuTuong: '🏫', thuTu: 2, moTa: 'Học theo từng buổi như trên lớp: buổi theo khung lớp, slot, slide bài giảng.' },
  { id: 'tu-vung', ten: 'Từ vựng', bieuTuong: '📚', thuTu: 3, moTa: 'Từ mới của bài → từ bằng hình → luyện thêm từ vựng.' },
  { id: 'chu-han', ten: 'Chữ viết & chữ Hán', bieuTuong: '🈶', thuTu: 4, moTa: 'Bảng chữ (Bài 0), chữ Hán của lớp, chữ Hán trong từ vựng, tập viết.' },
  { id: 'ngu-phap', ten: 'Ngữ pháp', bieuTuong: '🧩', thuTu: 5, moTa: 'Tổng quan ngữ pháp của bài → luyện từng phần → trộn cả bài.' },
  { id: 'hoi-thoai', ten: 'Hội thoại', bieuTuong: '💬', thuTu: 6, moTa: 'Hội thoại của bài, đọc to kiểu đề thi, hội thoại luyện thêm.' },
  { id: 'nghe', ten: 'Nghe', bieuTuong: '🎧', thuTu: 7, moTa: 'Luyện nghe của bài rồi nghe thêm, từ chậm đến bẫy.' },
  { id: 'doc', ten: 'Đọc hiểu', bieuTuong: '📖', thuTu: 8, moTa: 'Đoạn đọc từ ngắn đến dài.' },
  { id: 'noi-viet', ten: 'Nói & viết', bieuTuong: '🗣️', thuTu: 9, moTa: 'Luyện nói theo đề thi, viết, luyện câu 2 chiều.' },
  { id: 'on-tap', ten: 'Ôn tập & kiểm tra', bieuTuong: '🔁', thuTu: 10, moTa: 'Bài tập về nhà, luyện nhớ, đề tổng hợp, kiểm tra và thi thử.' },
  { id: 'theo-sach', ten: 'Theo sách', bieuTuong: '📕', thuTu: 11, moTa: 'Đi theo từng trang sách — tra khi cần.' },
];

type Luat = [RegExp, string, number | ((m: RegExpMatchArray) => number)];
const B = 'b\\d+';
const r = (s: string) => new RegExp(`^${s}$`);

/** Luật theo id — đi từ trên xuống, khớp đầu tiên thắng. [mẫu, nhóm, hạng trong nhóm]. */
const LUAT: Luat[] = [
  // ── Bắt đầu
  [r(`s113-${B}-00-.*`), 'bat-dau', 1],
  [r(`lt-${B}-lo-trinh`), 'bat-dau', 2],
  [r(`${B}-kho-00-.*`), 'bat-dau', 1],
  [r(`${B}-thi-thu-gioi-thieu`), 'bat-dau', 1],
  // ── Trên lớp: Buổi 1…7 theo khung lớp → slot (slide của cô) → slide bài giảng
  // Buổi ôn + luyện thi nói cuối bài (s113-b3-07-on-bai-3-thi-noi…) ⇒ Ôn tập (theo phiên iOS 29/11), trước đề thi thử.
  [r(`s113-${B}-0\\d-on-.*`), 'on-tap', 35],
  [r(`s113-${B}-0(\\d)-.*`), 'tren-lop', (m) => 10 + Number(m[1])],
  [r(`${B}-buoi-(\\d)-.*`), 'tren-lop', (m) => 10 + Number(m[1])],
  [r(`s113-slide-${B}-slot-(\\d+)-.*`), 'tren-lop', (m) => 100 + Number(m[1])],
  [r(`slot-(\\d+)-.*`), 'tren-lop', (m) => 100 + Number(m[1])],
  [r(`${B}-buoi-slide-(\\d+)`), 'tren-lop', (m) => 300 + Number(m[1])],
  // ── Từ vựng
  [r(`${B}-tu-vung`), 'tu-vung', 1],
  [r(`${B}-hinh-tu`), 'tu-vung', 2],
  [r(`${B}-kho-(\\d+)-.*`), 'tu-vung', (m) => 10 + Number(m[1])],
  [r(`${B}-on-tap-tu-vung-han-tu`), 'tu-vung', 40],
  [r(`(lt-${B}-tu-vung|${B}-lt-1-tu-vung)`), 'tu-vung', 50],
  // ── Chữ viết & chữ Hán (Bài 0: bảng chữ kana)
  [r('b0-hiragana'), 'chu-han', 1],
  [r('b0-dakuon'), 'chu-han', 2],
  [r('b0-katakana'), 'chu-han', 3],
  [r('b0-am-dac-biet'), 'chu-han', 4],
  [r('b0-luyen-kana'), 'chu-han', 5],
  [r('lt-b0-(hiragana-hang|cap-nham|am-duc-ghep|am-dac-biet|katakana)'), 'chu-han', 50],
  [r(`${B}-han-lop`), 'chu-han', 1],
  [r(`${B}-han-tu`), 'chu-han', 1],
  [r(`${B}-kanji`), 'chu-han', 2],
  [r(`${B}-tap-viet`), 'chu-han', 3],
  [r(`(lt-${B}-chu-han|${B}-lt-2-han-tu)`), 'chu-han', 50],
  // ── Ngữ pháp: tổng quan bài → luyện từng phần (thứ tự tác giả) → trộn
  [r(`${B}-ngu-phap`), 'ngu-phap', 1],
  [r(`${B}-on-tap-ngu-phap`), 'ngu-phap', 40],
  [r(`lt-${B}-ngu-phap-tron`), 'ngu-phap', 60],
  [r(`lt-${B}-(?:ngu-phap|np)-(\\d+)`), 'ngu-phap', (m) => 50 + Number(m[1])],
  // Luyện thể (て, từ điển, ない, た, たら…) + phần lẻ: trước "Ngữ pháp 1" — học dạng chia rồi mới dùng trong mẫu câu.
  [r(`lt-${B}-(ngu-phap-.+|the-.+|n-desu|ta-koto)`), 'ngu-phap', 50],
  [r(`${B}-lt-[34]-(chia-the|noi-the|chia|doi-kinh-ngu|ngu-phap|noi-cau|keigo|ngon-ngu|tu-noi|phan-biet|bay-n3)`), 'ngu-phap', 50],
  // ── Hội thoại
  [r(`${B}-(hoi-thoai|chao-hoi)`), 'hoi-thoai', 1],
  [r(`${B}-doc-to`), 'hoi-thoai', 2],
  [r(`(lt-${B}-hoi-thoai|${B}-lt-4-tinh-huong)`), 'hoi-thoai', 50],
  // ── Nghe
  [r(`${B}-nghe`), 'nghe', 1],
  [r(`(lt-${B}-nghe|${B}-lt-4-nghe-them|${B}-lt-5-nghe|${B}-lt-3-van-noi)`), 'nghe', 50],
  // ── Đọc
  [r(`${B}-doc`), 'doc', 1],
  [r(`(lt-${B}-doc-hieu|lt-b0-doc-tu-viet|${B}-lt-4-(doc|doc-them|van-canh))`), 'doc', 50],
  // ── Nói & viết
  [r(`${B}-noi`), 'noi-viet', 1],
  [r(`${B}-viet`), 'noi-viet', 2],
  [r(`${B}-luyen-cau`), 'noi-viet', 3],
  [r(`lt-${B}-noi-viet`), 'noi-viet', 50],
  // ── Ôn tập & kiểm tra
  [r(`slide-tong-hop-${B}`), 'on-tap', 1],
  [r(`${B}-bai-tap`), 'on-tap', 2],
  [r(`${B}-luyen-nho`), 'on-tap', 3],
  [r('(bt-.+|on-giua-ky-.+|chia-the-te-bt-.+)'), 'on-tap', 10],
  [r(`(lt-${B}-(de-tong-hop|de-kiem-tra|on-tong)|${B}-lt-5-(tong-hop|de-mini))`), 'on-tap', 20],
  [r(`${B}-kiem-tra(-.+)?`), 'on-tap', 30],
  [r(`${B}-thi-thu-.*(chien-luoc|form)`), 'on-tap', 38],
  [r(`${B}-(thi-thu-.+|de-\\d+)`), 'on-tap', 40],
  [r(`${B}-lo-trinh-sau-khoa`), 'on-tap', 90],
  // ── Theo sách
  [r(`${B}-sach`), 'theo-sach', 1],
];

/** Lưới đỡ: mục không khớp luật nào thì theo loại bài. */
const THEO_LOAI: Record<Kind, string> = {
  intro: 'bat-dau', vocab: 'tu-vung', kanji: 'chu-han', kana: 'chu-han', grammar: 'ngu-phap',
  conversation: 'hoi-thoai', listening: 'nghe', reading: 'doc', speaking: 'noi-viet', writing: 'noi-viet',
  homework: 'on-tap', review: 'on-tap',
};

/** Nhóm + hạng thô của một mục; `theoLoai` = không khớp luật id nào (script xuất cảnh báo). */
export function nhomCuaMuc(l: Pick<Lesson, 'id' | 'kind'>): { nhom: string; hang: number; theoLoai?: true } {
  if (l.kind === 'intro' && l.id === 'bat-dau') return { nhom: 'bat-dau', hang: 0 };
  for (const [re, nhom, hang] of LUAT) {
    const m = l.id.match(re);
    if (m) return { nhom, hang: typeof hang === 'function' ? hang(m) : hang };
  }
  return { nhom: THEO_LOAI[l.kind] ?? 'on-tap', hang: 70, theoLoai: true };
}

export function ganNhomHocDekiru(lessons: Lesson[]): Record<string, GanNhomHoc> | null {
  if (!lessons.length) return null;
  const theoNhom = new Map<string, { id: string; hang: number; i: number }[]>();
  lessons.forEach((l, i) => {
    const { nhom, hang } = nhomCuaMuc(l);
    if (!theoNhom.has(nhom)) theoNhom.set(nhom, []);
    theoNhom.get(nhom)!.push({ id: l.id, hang, i });
  });
  const ra: Record<string, GanNhomHoc> = {};
  for (const [nhom, ds] of theoNhom) {
    ds.sort((a, b) => a.hang - b.hang || a.i - b.i).forEach((x, k) => { ra[x.id] = { nhomHoc: nhom, thuTuHoc: k + 1 }; });
  }
  return ra;
}
